import express, { type ErrorRequestHandler } from 'express';

import cors from 'cors';
import helmet from 'helmet';

import { createServer } from 'node:http';
import { Server } from 'socket.io';

import { initial } from '@sterile/core';

import { ApiError, errorResponse } from './errors/api-error.js';

import { parseSessionId } from './security/session-id.js';

import { requireSimulation, simulationEnabled } from './security/simulation-identity.js';

import { executeSimulationCommand } from './services/simulation-service.js';

import { MemorySessionRepository } from './repositories/memory-session-repository.js';

import { RepositoryError, type SessionRepository } from './repositories/session-repository.js';

interface ApplicationOptions {
  origin?: string;
  repository?: SessionRepository;
  databaseProbe?: () => Promise<unknown>;
}

export function createApplication(options: ApplicationOptions = {}) {
  const app = express();
  const server = createServer(app);

  const origin = options.origin ?? 'http://localhost:5173';

  const repository = options.repository ?? new MemorySessionRepository();

  const io = new Server(server, {
    cors: {
      origin,
    },
    maxHttpBufferSize: 16 * 1024,

    allowRequest(request, callback) {
      const requestOrigin = request.headers.origin;

      const permitted =
        simulationEnabled() && (requestOrigin === undefined || requestOrigin === origin);

      callback(null, permitted);
    },
  });

  app.disable('x-powered-by');

  app.use(helmet());

  app.use(
    cors({
      origin,
    }),
  );

  app.use(
    express.json({
      limit: '16kb',
    }),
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
      persistence: 'memory',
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

  app.get('/api/demo/:id', (req, res, next) => {
    try {
      const id = parseSessionId(req.params.id);

      res.setHeader('Cache-Control', 'no-store');

      res.json(repository.get(id) ?? initial());
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/demo/:id', (req, res, next) => {
    try {
      const id = parseSessionId(req.params.id);

      const current = repository.get(id) ?? initial();

      const updated = executeSimulationCommand(current, req.body);

      repository.commit(id, current.revision, updated);

      // Broadcast only after a successful commit.
      io.to(`demo:${id}`).emit('state', updated);

      res.setHeader('Cache-Control', 'no-store');

      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  io.on('connection', (socket) => {
    socket.on('subscribe', async (input: unknown) => {
      try {
        requireSimulation();

        const id = parseSessionId(input);

        // A socket subscribes to one simulation
        // session at a time.
        for (const room of socket.rooms) {
          if (room.startsWith('demo:')) {
            await socket.leave(room);
          }
        }

        await socket.join(`demo:${id}`);

        socket.emit('state', repository.get(id) ?? initial());
      } catch {
        socket.emit('subscription_error', {
          code: 'INVALID_SUBSCRIPTION',
        });
      }
    });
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
