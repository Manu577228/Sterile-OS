import type { CallAuthorizationDependencies } from './twilio/call-authorization.js';
import { createTelephoneBridge } from './twilio/internal-bridge.js';
import { registerWorkspaceConnections } from './realtime/workspace-connections.js';
import type { WorkspaceAccess } from './auth/workspace-access.js';
import { createWorkspaceRouter } from './routes/workspaces.js';

import type { SterileAuth } from './auth/auth.js';
import { toNodeHandler, fromNodeHeaders } from 'better-auth/node';
import type { LedgerReader } from './repositories/postgres-ledger-reader.js';

import type { PersistentRepository } from './repositories/persistent-repository.js';

import { parseCommand, CommandValidationError } from '@sterile/core';

import { resolveSimulationActor } from './security/simulation-identity.js';

import { MemoryIdempotencyStore } from './idempotency/idempotency-store.js';

import { executeIdempotentCommand } from './services/idempotent-command-service.js';

import { registerSubscriptions } from './realtime/subscription-handler.js';
import express, { type ErrorRequestHandler } from 'express';

import cors from 'cors';
import helmet from 'helmet';

import { createServer } from 'node:http';
import { Server } from 'socket.io';

import { initial } from '@sterile/core';

import { ApiError, errorResponse } from './errors/api-error.js';

import { parseSessionId } from './security/session-id.js';

import { requireSimulation, simulationEnabled } from './security/simulation-identity.js';

import { MemorySessionRepository } from './repositories/memory-session-repository.js';

import { RepositoryError, type SessionRepository } from './repositories/session-repository.js';

interface ApplicationOptions {
  workspaceAccess?: WorkspaceAccess;

  // DATABASE_TELEPHONE_AUTH_V1
  telephoneAuthorization?: CallAuthorizationDependencies;

  auth?: SterileAuth;
  ledgerReader?: LedgerReader;
  persistentRepository?: PersistentRepository;
  origin?: string;
  repository?: SessionRepository;
  databaseProbe?: () => Promise<unknown>;
}

export function createApplication(options: ApplicationOptions = {}) {
  const app = express();
  const server = createServer(app);

  const origin = options.origin ?? 'http://localhost:5173';

  const repository = options.repository ?? new MemorySessionRepository();

  const idempotency = new MemoryIdempotencyStore();

  const persistentRepository = options.persistentRepository;

  const sessionReader = persistentRepository ?? repository;

  const persistenceMode = persistentRepository ? 'postgres' : 'memory';

  const io = new Server(server, {
    cors: {
      origin,
    },
    maxHttpBufferSize: 16 * 1024,
    destroyUpgrade: false,

    allowRequest(request, callback) {
      const requestOrigin = request.headers.origin;

      const permitted =
        (simulationEnabled() ||
          Boolean(options.auth && options.workspaceAccess && options.persistentRepository)) &&
        (requestOrigin === undefined || requestOrigin === origin);

      callback(null, permitted);
    },
  });

  // Explicitly dispatch upgrade paths; Engine.IO must not destroy Relay sockets.
  server.on('upgrade', (request, socket) => {
    const url = request.url ?? '';
    if (url.startsWith('/socket.io/')) return;
    if (url === '/twilio/relay' && process.env.RENDER === 'true' &&
        process.env.ENABLE_TWILIO === 'true' &&
        process.env.ENABLE_CONVERSATION_RELAY === 'true') return;
    socket.destroy();
  });

  if (options.auth && options.workspaceAccess && options.persistentRepository) {
    registerWorkspaceConnections(
      io,
      options.auth,
      origin,
      options.workspaceAccess,
      options.persistentRepository,
    );
  }

  app.disable('x-powered-by');

  app.use(helmet());

  app.use(
    cors({
      origin,
    }),
  );

  if (options.auth) {
    if (options.workspaceAccess && options.persistentRepository && options.ledgerReader) {
      app.use(
        '/api/workspaces',
        createWorkspaceRouter({
          auth: options.auth,
          access: options.workspaceAccess,
          repository: options.persistentRepository,
          ledgerReader: options.ledgerReader,
          onWorkspaceChanged: () => {
            io.of('/workspace').emit('workspace:changed');
          },
        }),
      );
    }

    const auth = options.auth;

    app.all(/^\/api\/auth(?:\/.*)?$/, toNodeHandler(auth));

    app.get('/api/me', async (req, res, next) => {
      try {
        res.setHeader('Cache-Control', 'no-store');

        const session = await auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });

        if (!session) {
          res.status(401).json({
            error: {
              code: 'UNAUTHENTICATED',
              message: 'Authentication required',
            },
          });
          return;
        }

        res.json({
          user: {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            emailVerified: session.user.emailVerified,
          },
        });
      } catch (error) {
        next(error);
      }
    });
  }

  app.use(
    express.json({
      limit: '16kb',
    }),
  );

  // TWILIO_INTERNAL_BRIDGE_V1
  app.use(
    '/internal/twilio',
    createTelephoneBridge(
      options.telephoneAuthorization,
      options.persistentRepository
    )
  );


  // Prevent browser requests from unexpected origins.
  app.use('/api/demo', (req, _res, next) => {
    const requestOrigin = req.headers.origin;

    if (requestOrigin && requestOrigin !== origin) {
      next(new ApiError(403, 'FORBIDDEN', 'Request origin is not permitted'));

      return;
    }

    try {
      requireSimulation();
      next();
    } catch (error) {
      next(error);
    }
  });

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      mode: 'simulation',
      simulationEnabled: simulationEnabled(),
      databaseConfigured: !!options.databaseProbe,
      persistence: persistenceMode,
    });
  });

  app.get('/ready', async (_req, res) => {
    try {
      if (options.databaseProbe) {
        await options.databaseProbe();
      }

      res.json({
        ready: true,
        database: options.databaseProbe ? 'reachable' : 'not configured',
      });
    } catch {
      res.status(503).json({
        ready: false,
      });
    }
  });

  app.get('/api/demo/:id/ledger', async (req, res, next) => {
    try {
      requireSimulation();

      const id = parseSessionId(req.params.id);

      res.setHeader('Cache-Control', 'no-store');

      if (!options.ledgerReader) {
        res.status(503).json({
          error: 'Persistent ledger is unavailable in memory mode',
          code: 'LEDGER_UNAVAILABLE',
        });

        return;
      }

      const ledger = await options.ledgerReader.getLedger(id);

      res.json(ledger);
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/demo/:id', async (req, res, next) => {
    try {
      const id = parseSessionId(req.params.id);

      res.setHeader('Cache-Control', 'no-store');

      res.json((await sessionReader.get(id)) ?? initial());
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/demo/:id', async (req, res, next) => {
    try {
      requireSimulation();

      const id = parseSessionId(req.params.id);
      const command = parseCommand(req.body);

      const actor = resolveSimulationActor(command.type);

      const key = req.get('Idempotency-Key');

      if (persistentRepository && !key) {
        throw new ApiError(
          400,
          'INVALID_IDEMPOTENCY_KEY',
          'Persistent commands require an idempotency key',
        );
      }

      const result = persistentRepository
        ? await persistentRepository.execute(id, command, actor, key!)
        : executeIdempotentCommand(repository, idempotency, id, command, actor, key);

      if (!result.replayed) {
        io.to(`demo:${id}`).emit('state', result.state);
      }

      res.setHeader('Cache-Control', 'no-store');

      res.setHeader('Idempotency-Replayed', String(result.replayed));

      res.json(result.state);
    } catch (error) {
      if (error instanceof CommandValidationError) {
        next(new ApiError(400, 'INVALID_COMMAND', error.message));
        return;
      }

      next(error);
    }
  });

  io.on('connection', (socket) => {
    if (!simulationEnabled()) {
      socket.disconnect();
      return;
    }

    registerSubscriptions(socket, sessionReader);
  });

  const handleError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error instanceof ApiError) {
      res.status(error.status).json(errorResponse(error));
      return;
    }

    if (error instanceof RepositoryError) {
      if (error.code === 'REVISION_CONFLICT') {
        res.status(409).json({
          code: 'STALE_REVISION',
          error: 'Session has changed',
        });
        return;
      }

      if (error.code === 'CAPACITY_REACHED') {
        res.status(503).json({
          code: 'CAPACITY_REACHED',
          error: 'Simulation capacity reached',
        });
        return;
      }
    }

    if (error?.type === 'entity.parse.failed') {
      res.status(400).json({
        code: 'INVALID_COMMAND',
        error: 'Malformed JSON request',
      });
      return;
    }

    if (error?.type === 'entity.too.large') {
      res.status(413).json({
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Request body exceeds the limit',
      });
      return;
    }

    // Do not expose internal exception messages,
    // credentials or stack traces to clients.
    console.error(
      'Unexpected request failure',
      error instanceof Error ? error.name : 'UnknownError',
    );

    res.status(500).json({
      code: 'INTERNAL_ERROR',
      error: 'Unexpected server failure',
    });
  };

  app.use(handleError);

  return {
    app,
    server,
    io,
    repository,
  };
}
