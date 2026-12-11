import { proposalRegistry as pendingProposalRegistry } from '../ai/services/proposal-registry.js';
import { pairingStore } from '../twilio/pairing-store.js';
import { fromNodeHeaders as pairingHeaders } from 'better-auth/node';
import {
  approveProposal,
  rejectProposal,
  ProposalUnavailableError,
} from '../ai/services/proposal-executor.js';

import { parseApprovalRequest } from '../ai/services/approval-request.js';

import { fromNodeHeaders as approvalHeaders } from 'better-auth/node';
import { createInterpretHandler } from '../ai/services/interpret-handler.js';
import { json } from 'express';
import { Router, type Request, type Response } from 'express';

import { fromNodeHeaders } from 'better-auth/node';

import type { SterileAuth } from '../auth/auth.js';

import type { WorkspaceAccess } from '../auth/workspace-access.js';

import type { PersistentRepository } from '../repositories/persistent-repository.js';

import type { LedgerReader } from '../repositories/postgres-ledger-reader.js';

import { parseSessionId } from '../security/session-id.js';

interface Dependencies {
  auth: SterileAuth;
  access: WorkspaceAccess;
  repository: PersistentRepository;
  ledgerReader: LedgerReader;
  onWorkspaceChanged?: () => void;
}

function unauthorized(res: Response) {
  res.status(401).json({
    error: {
      code: 'UNAUTHENTICATED',
      message: 'Authentication required',
    },
  });
}

function forbidden(res: Response) {
  res.status(403).json({
    error: {
      code: 'FORBIDDEN',
      message: 'Workspace access denied',
    },
  });
}

export function createWorkspaceRouter(dependencies: Dependencies) {
  const { auth, access, repository, ledgerReader } = dependencies;

  const router = Router();
  router.use(json({ limit: '16kb' }));

  router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  async function authenticate(req: Request, res: Response) {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      unauthorized(res);
      return null;
    }

    return session.user;
  }

  async function authorize(req: Request, res: Response) {
    const user = await authenticate(req, res);

    if (!user) {
      return null;
    }

    const sessionId = parseSessionId(req.params.id);

    const membership = await access.getMembership(sessionId, user.id);

    if (!membership) {
      forbidden(res);
      return null;
    }

    return {
      user,
      sessionId,
      membership,
    };
  }

  router.get('/', async (req, res, next) => {
    try {
      const user = await authenticate(req, res);

      if (!user) return;

      const memberships = await access.listMemberships(user.id);

      res.json({
        workspaces: memberships.map((item) => ({
          id: item.sessionId,
          role: item.role,
        })),
        limit: 100,
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/:id/new-simulation', async (req, res, next) => {
    try {
      const context = await authorize(req, res);
      if (!context) return;
      if (context.membership.role !== 'admin' ||
          req.get('origin') !== new URL(process.env.BETTER_AUTH_URL!).origin) {
        return forbidden(res);
      }
      if (!req.is('application/json') || !req.body || Array.isArray(req.body) ||
          typeof req.body !== 'object' || Object.keys(req.body).length !== 0) {
        return res.sendStatus(400);
      }
      const id = await access.createSimulation(context.sessionId, context.user.id);
      if (!id) return forbidden(res);
      return res.status(201).json({ id, role: 'admin' });
    } catch (error) {
      if (error instanceof Error && error.message === 'SIMULATION_RATE_LIMITED') {
        return res.status(429).json({ error: { code: 'SIMULATION_RATE_LIMITED', message: 'Please wait before creating another simulation.' } });
      }
      next(error);
    }
  });

  router.get('/:id/access', async (req, res, next) => {
    try {
      const context = await authorize(req, res);

      if (!context) return;

      res.json({
        workspaceId: context.sessionId,
        userId: context.user.id,
        role: context.membership.role,
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const context = await authorize(req, res);

      if (!context) return;

      const state = await repository.get(context.sessionId);

      if (!state) {
        res.status(404).json({
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Workspace unavailable',
          },
        });
        return;
      }

      res.json(state);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/ledger', async (req, res, next) => {
    try {
      const context = await authorize(req, res);

      if (!context) return;

      const ledger = await ledgerReader.getLedger(context.sessionId);

      res.json(ledger);
    } catch (error) {
      next(error);
    }
  });

  router.post('/:id/commands', async (req, res, next) => {
    try {
      const context = await authorize(req, res);

      if (!context) return;

      const origin = req.get('origin');
      const trustedOrigin = new URL(process.env.BETTER_AUTH_URL!).origin;

      if (origin !== trustedOrigin) {
        forbidden(res);
        return;
      }

      if (!req.is('application/json')) {
        res.status(415).json({
          error: {
            code: 'INVALID_COMMAND',
            message: 'JSON request required',
          },
        });
        return;
      }

      const requestKey = req.get('Idempotency-Key');

      if (!requestKey) {
        res.status(400).json({
          error: {
            code: 'INVALID_COMMAND',
            message: 'Idempotency-Key required',
          },
        });
        return;
      }

      const result = await repository.execute(
        context.sessionId,
        req.body,
        {
          id: context.user.id,
          role: context.membership.role,
        },
        requestKey,
        context.user.id,
      );

      res.setHeader('Idempotency-Replayed', String(result.replayed));

      if (!result.replayed) {
        dependencies.onWorkspaceChanged?.();
      }

      res.json(result.state);
    } catch (error) {
      next(error);
    }
  });

  router.post(
    '/:id/ai/interpret',
    createInterpretHandler({
      auth,
      access,
      repository,
    }),
  );

  for (const operation of ['approve', 'reject'] as const) {
    router.post(`/:id/ai/${operation}`, async (req, res, next) => {
      try {
        res.setHeader('Cache-Control', 'no-store');

        const context = await authorize(req, res);

        if (!context) return;

        const trustedOrigin = new URL(process.env.BETTER_AUTH_URL!).origin;

        if (req.get('origin') !== trustedOrigin) {
          forbidden(res);
          return;
        }

        if (!req.is('application/json')) {
          res.status(415).json({
            error: {
              code: 'INVALID_APPROVAL',
              message: 'JSON request required',
            },
          });
          return;
        }

        const proposalId = parseApprovalRequest(req.body);

        if (!proposalId) {
          res.status(400).json({
            error: {
              code: 'INVALID_APPROVAL',
              message: 'A valid proposalId is required',
            },
          });
          return;
        }

        const session = await auth.api.getSession({
          headers: approvalHeaders(req.headers),
        });

        if (!session || session.user.id !== context.user.id) {
          res.status(401).json({
            error: {
              code: 'UNAUTHORIZED',
              message: 'Authentication required',
            },
          });
          return;
        }

        const membership = await access.getMembership(context.sessionId, context.user.id);

        if (!membership || membership.role !== context.membership.role) {
          forbidden(res);
          return;
        }

        const actor = {
          userId: context.user.id,
          sessionId: session.session.id,
          workspaceId: context.sessionId,
          role: membership.role,
        };

        if (res.destroyed) return;

        if (operation === 'reject') {
          rejectProposal(proposalId, actor);

          res.json({
            proposalId,
            status: 'rejected',
            executed: false,
          });
          return;
        }

        const result = await approveProposal(repository, proposalId, actor);

        res.setHeader('Idempotency-Replayed', String(result.replayed));

        if (!result.replayed) {
          dependencies.onWorkspaceChanged?.();
        }

        res.json({
          proposalId,
          status: 'approved',
          executed: true,
          replayed: result.replayed,
          state: result.state,
        });
      } catch (error) {
        if (error instanceof ProposalUnavailableError) {
          res.status(409).json({
            error: {
              code: error.code,
              message: error.message,
            },
          });
          return;
        }

        next(error);
      }
    });
  }


  // TWILIO_PAIRING_API_V1

  const pairingIssuedAt = new Map<string, number>();

  router.post('/:id/twilio/pairing', async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');

    try {
      const context = await authorize(req, res);

      if (!context) return;

      const configuredUrl = process.env.BETTER_AUTH_URL;

      if (
        !configuredUrl ||
        req.get('Origin') !== new URL(configuredUrl).origin
      ) {
        return res.sendStatus(403);
      }

      if (!req.is('application/json')) {
        return res.sendStatus(415);
      }

      if (
        !req.body ||
        typeof req.body !== 'object' ||
        Array.isArray(req.body) ||
        Object.keys(req.body).length !== 0
      ) {
        return res.status(400).json({
          error: {
            code: 'INVALID_PAIRING_REQUEST',
            message: 'Expected an empty JSON object.'
          }
        });
      }

      if (
        !['surgeon', 'nurse'].includes(
          context.membership.role
        )
      ) {
        return res.sendStatus(403);
      }

      const session = await auth.api.getSession({
        headers: pairingHeaders(req.headers)
      });

      if (
        !session ||
        session.user.id !== context.user.id
      ) {
        return res.sendStatus(401);
      }

      if (res.destroyed) return;

      const now = Date.now();

      for (const [key, issuedAt] of pairingIssuedAt) {
        if (now - issuedAt >= 60000) {
          pairingIssuedAt.delete(key);
        }
      }

      const rateKey = context.user.id;
      const previous = pairingIssuedAt.get(rateKey);

      if (
        (previous !== undefined && now - previous < 30000) ||
        pairingIssuedAt.size >= 1000
      ) {
        res.setHeader('Retry-After', '30');
        return res.status(429).json({
          error: {
            code: 'PAIRING_RATE_LIMITED',
            message: 'Please wait before requesting another code.'
          }
        });
      }

      pairingIssuedAt.set(rateKey, now);

      const pairing = pairingStore.issue({
        userId: context.user.id,
        sessionId: session.session.id,
        workspaceId: context.sessionId,
        role: context.membership.role
      });

      return res.status(201).json({
        code: pairing.code,
        expiresAt: pairing.expiresAt,
        expiresIn: 120
      });

    } catch (error) {
      if (
        error instanceof Error &&
        [
          'PAIRING_CAPACITY',
          'PAIRING_UNAVAILABLE'
        ].includes(error.message)
      ) {
        return res.status(503).json({
          error: {
            code: 'PAIRING_UNAVAILABLE',
            message: 'Telephone pairing is temporarily unavailable.'
          }
        });
      }

      next(error);
    }
  });


  // PENDING_PROPOSAL_API_V1

  router.get('/:id/ai/pending', async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');

    try {
      const context = await authorize(req, res);

      if (!context) return;

      const session = await auth.api.getSession({
        headers: pairingHeaders(req.headers)
      });

      if (
        !session ||
        session.user.id !== context.user.id
      ) {
        return res.sendStatus(401);
      }

      const membership = await access.getMembership(
        context.sessionId,
        context.user.id
      );

      if (
        !membership ||
        membership.role !== context.membership.role ||
        !['surgeon', 'nurse'].includes(membership.role)
      ) {
        return res.sendStatus(403);
      }

      const actor = {
        userId: context.user.id,
        sessionId: session.session.id,
        workspaceId: context.sessionId,
        role: membership.role
      };

      const proposal = pendingProposalRegistry.findPending(actor);

      if (!proposal) {
        return res.json({ proposal: null });
      }

      return res.json({
        proposal: {
          id: proposal.id,
          createdAt: proposal.createdAt,
          expiresAt: proposal.expiresAt,
          expectedVersion:
            proposal.decision.expectedVersion,
          decision: proposal.decision
        }
      });

    } catch (error) {
      next(error);
    }
  });


  // LIVE_PAIRING_STATUS_API_V1

  for (const operation of ['status', 'disconnect'] as const) {
    const handler = async (
      req: import('express').Request,
      res: import('express').Response,
      next: import('express').NextFunction,
    ) => {
      res.setHeader('Cache-Control', 'no-store');

      try {
        const context = await authorize(req, res);

        if (!context) return;

        if (operation === 'disconnect') {
          const configuredUrl = process.env.BETTER_AUTH_URL;

          if (
            !configuredUrl ||
            req.get('Origin') !== new URL(configuredUrl).origin
          ) {
            return res.sendStatus(403);
          }

          if (!req.is('application/json')) {
            return res.sendStatus(415);
          }
        }

        const session = await auth.api.getSession({
          headers: pairingHeaders(req.headers)
        });

        if (!session || session.user.id !== context.user.id) {
          return res.sendStatus(401);
        }

        const membership = await access.getMembership(
          context.sessionId,
          context.user.id
        );

        if (
          !membership ||
          membership.role !== context.membership.role ||
          !['surgeon', 'nurse'].includes(membership.role)
        ) {
          return res.sendStatus(403);
        }

        const actor = {
          userId: context.user.id,
          sessionId: session.session.id,
          workspaceId: context.sessionId,
          role: membership.role
        };

        if (operation === 'disconnect') {
          pairingStore.disconnectActor(actor);
        }

        return res.json(pairingStore.getStatus(actor));

      } catch (error) {
        next(error);
      }
    };

    const route = `/:id/twilio/pairing/${operation}`;

    if (operation === 'status') {
      router.get(route, handler);
    } else {
      router.post(route, handler);
    }
  }

  return router;
}
