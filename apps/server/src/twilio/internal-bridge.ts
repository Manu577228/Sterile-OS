import { stageTelephoneProposal } from './stage-telephone-proposal.js';
import type { PersistentRepository } from '../repositories/persistent-repository.js';
import {
  authorizeTelephoneCall,
  type CallAuthorizationDependencies,
} from './call-authorization.js';
import { Router } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { pairingStore } from './pairing-store.js';

// LIVE_DATABASE_AUTHORIZATION_V1

export function createTelephoneBridge(
  authorization?: CallAuthorizationDependencies,
  repository?: PersistentRepository,
) {
  const router = Router();

  router.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');

    if (process.env.ENABLE_TWILIO !== 'true') {
      return res.sendStatus(503);
    }

    const address = req.socket.remoteAddress;

    if (
      address !== '127.0.0.1' &&
      address !== '::1' &&
      address !== '::ffff:127.0.0.1'
    ) {
      return res.sendStatus(403);
    }

    const secret = process.env.TWILIO_INTERNAL_SECRET;
    const provided = req.get('X-Internal-Secret');

    if (
      !secret ||
      !provided ||
      !/^[a-f0-9]{64}$/.test(secret) ||
      !/^[a-f0-9]{64}$/.test(provided)
    ) {
      return res.sendStatus(403);
    }

    if (!timingSafeEqual(
      Buffer.from(secret, 'hex'),
      Buffer.from(provided, 'hex'),
    )) {
      return res.sendStatus(403);
    }

    next();
  });

  router.post('/redeem', async (req, res) => {
    if (!req.is('application/json')) {
      return res.sendStatus(415);
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).length !== 2 ||
      typeof body.callSid !== 'string' ||
      typeof body.code !== 'string' ||
      !/^CA[a-fA-F0-9]{32}$/.test(body.callSid) ||
      !/^\d{6}$/.test(body.code)
    ) {
      return res.sendStatus(400);
    }

    const actor = pairingStore.redeem(
      body.callSid,
      body.code,
    );

    if (!actor) {
      return res.status(401).json({
        paired: false,
      });
    }

    const authorized = authorization
      ? await authorizeTelephoneCall(
          body.callSid,
          authorization
        )
      : null;

    if (!authorized) {
      pairingStore.revoke(body.callSid);

      return res.status(401).json({
        paired: false
      });
    }

    console.log('[Telephone] Authorized pairing established');

    return res.json({
      paired: true,
    });
  });


  // CALL_BINDING_VALIDATION_V1

  router.post('/validate', async (req, res) => {
    if (!req.is('application/json')) {
      return res.sendStatus(415);
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).length !== 1 ||
      typeof body.callSid !== 'string' ||
      !/^CA[a-fA-F0-9]{32}$/.test(body.callSid)
    ) {
      return res.sendStatus(400);
    }

    const actor = authorization
      ? await authorizeTelephoneCall(
          body.callSid,
          authorization
        )
      : null;

    if (!actor) {
      return res.status(401).json({
        paired: false
      });
    }

    return res.json({
      paired: true
    });
  });


  // Read-only, minimal status; identity and workspace are resolved server-side.
  router.post('/status', async (req, res, next) => {
    if (!authorization || !repository) return res.sendStatus(503);
    if (!req.is('application/json')) return res.sendStatus(415);
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).length !== 1 || typeof body.callSid !== 'string' ||
        !/^CA[a-fA-F0-9]{32}$/.test(body.callSid)) return res.sendStatus(400);
    try {
      const actor = await authorizeTelephoneCall(body.callSid, authorization);
      if (!actor) return res.sendStatus(401);
      const state = await repository.get(actor.workspaceId);
      if (!state) return res.sendStatus(404);
      const current = await authorizeTelephoneCall(body.callSid, authorization);
      if (!current || current.userId !== actor.userId || current.workspaceId !== actor.workspaceId ||
          current.sessionId !== actor.sessionId || current.role !== actor.role) return res.sendStatus(401);
      return res.json({
        draftStatus: state.draft?.status ?? 'none',
        pendingRequests: Math.max(0, state.requests - state.acknowledged),
      });
    } catch (error) { next(error); }
  });

  // TELEPHONE_PROPOSAL_BRIDGE_V1

  router.post('/proposal', async (req, res, next) => {
    if (!authorization || !repository) {
      return res.sendStatus(503);
    }

    if (!req.is('application/json')) {
      return res.sendStatus(415);
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).length !== 2 ||
      !Object.hasOwn(body, 'intent') ||
      typeof body.callSid !== 'string' ||
      !/^CA[a-fA-F0-9]{32}$/.test(body.callSid)
    ) {
      return res.sendStatus(400);
    }

    try {
      const result = await stageTelephoneProposal(
        body.callSid,
        body.intent,
        authorization,
        repository
      );

      if (result.status === 'staged') {
        return res.status(201).json({
          staged: true,
          executed: false
        });
      }

      const code = result.status === 'rejected'
        ? result.code
        : result.status === 'not_proposed'
          ? result.decision.status === 'rejected' || result.decision.status === 'clarification'
            ? result.decision.code
            : 'NO_PROPOSAL'
          : 'NO_PROPOSAL';

      // Log only server-defined diagnostic codes, never speech, identifiers or credentials.
      console.warn('[Telephone] Proposal not staged:', code);
      return res.json({
        staged: false,
        executed: false,
        code,
      });

    } catch (error) {
      next(error);
    }
  });

  return router;
}
