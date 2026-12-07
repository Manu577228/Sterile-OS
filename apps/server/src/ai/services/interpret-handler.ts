import { validateLifecycle } from '../safety/lifecycle-validation.js';
import { proposalRegistry } from './proposal-registry.js';
import { audioCache } from '../../voice/cache/audio-cache.js';
import { createVoiceProvider } from '../../voice/providers/mithi-provider.js';
import { formatSpokenResponse } from '../../voice/services/spoken-response.js';

import type { Request, Response, NextFunction } from 'express';

import { fromNodeHeaders } from 'better-auth/node';

import type { SterileAuth } from '../../auth/auth.js';
import type { WorkspaceAccess } from '../../auth/workspace-access.js';
import type { PersistentRepository } from '../../repositories/persistent-repository.js';

import { createIntentProvider } from '../providers/provider-factory.js';
import { IntentService } from './intent-service.js';

interface Options {
  auth: SterileAuth;
  access: WorkspaceAccess;
  repository: PersistentRepository;
}

export function createInterpretHandler(options: Options) {
  const active = new Set<string>();

  const requests = new Map<string, { count: number; expiresAt: number }>();

  let activeRequests = 0;

  return async function interpret(req: Request, res: Response, next: NextFunction) {
    res.setHeader('Cache-Control', 'no-store');

    let acquired = false;
    let userId = '';

    try {
      const session = await options.auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (!session?.user) {
        return res.status(401).json({
          code: 'UNAUTHENTICATED',
        });
      }

      userId = session.user.id;

      const origin = new URL(process.env.BETTER_AUTH_URL!).origin;

      if (req.get('origin') !== origin) {
        return res.status(403).json({
          code: 'ORIGIN_FORBIDDEN',
        });
      }

      if (!req.is('application/json')) {
        return res.status(415).json({
          code: 'JSON_REQUIRED',
        });
      }

      const workspaceId = String(req.params.id);

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(workspaceId)
      ) {
        return res.status(400).json({
          code: 'INVALID_WORKSPACE',
        });
      }

      const membership = await options.access.getMembership(workspaceId, userId);

      if (!membership) {
        return res.status(403).json({
          code: 'FORBIDDEN',
        });
      }

      const body = req.body;

      if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body) ||
        Object.keys(body).length !== 1 ||
        typeof body.utterance !== 'string' ||
        !body.utterance.trim() ||
        body.utterance.length > 1000
      ) {
        return res.status(400).json({
          code: 'INVALID_UTTERANCE',
        });
      }

      const now = Date.now();

      for (const [key, value] of requests) {
        if (value.expiresAt <= now) {
          requests.delete(key);
        }
      }

      const quota = requests.get(userId) ?? {
        count: 0,
        expiresAt: now + 60000,
      };

      if (
        quota.count >= 10 ||
        active.has(userId) ||
        activeRequests >= 4 ||
        (!requests.has(userId) && requests.size >= 1000)
      ) {
        res.setHeader('Retry-After', '60');

        return res.status(429).json({
          code: 'AI_RATE_LIMIT',
        });
      }

      const proposalActor = {
        userId,
        sessionId: session.session.id,
        workspaceId,
        role: membership.role,
      };

      proposalRegistry.invalidate(proposalActor);

      const state = await options.repository.get(workspaceId);

      if (!state) {
        return res.status(404).json({
          code: 'WORKSPACE_NOT_FOUND',
        });
      }

      // Recheck concurrency after asynchronous state read.
      if (active.has(userId) || activeRequests >= 4) {
        return res.status(429).json({
          code: 'AI_BUSY',
        });
      }

      quota.count++;
      requests.set(userId, quota);

      active.add(userId);
      activeRequests++;
      acquired = true;

      const controller = new AbortController();

      const cancel = () => {
        if (!res.writableEnded) {
          controller.abort();
        }
      };

      res.once('close', cancel);

      try {
        const service = new IntentService(createIntentProvider());

        const result = await service.interpret(
          body.utterance,
          membership.role,
          state.revision,
          controller.signal,
        );

        if (controller.signal.aborted) return;

        // Revalidate authorization after inference.
        const currentSession = await options.auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });

        const currentMembership = await options.access.getMembership(workspaceId, userId);

        if (
          currentSession?.user.id !== userId ||
          !currentMembership ||
          currentMembership.role !== membership.role
        ) {
          return res.status(403).json({
            code: 'AUTHORIZATION_CHANGED',
          });
        }

        const latest = await options.repository.get(workspaceId);

        if (!latest || latest.revision !== state.revision) {
          return res.status(409).json({
            code: 'STALE_REVISION',
          });
        }

        let speech = null;
        let speechError: string | null = null;

        if (req.query.voice === 'true') {
          try {
            const provider = createVoiceProvider();

            const spokenText = formatSpokenResponse(result.decision);
            const cacheKey = audioCache.key(spokenText);

            const cached = audioCache.get(cacheKey);
            const cacheHit = cached !== undefined;

            const audio = cached ?? (await provider.generate(spokenText, controller.signal));

            if (!cacheHit && !controller.signal.aborted) {
              audioCache.set(cacheKey, audio);
            }

            speech = {
              provider: audio.provider,
              voice: audio.voice,
              contentType: audio.contentType,
              latencyMs: audio.latencyMs,
              audioBase64: audio.audio.toString('base64'),
              cacheHit,
            };
          } catch {
            speechError = 'VOICE_UNAVAILABLE';
          }
        }

        if (controller.signal.aborted) return;

        const finalSession = await options.auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });

        const finalMembership = await options.access.getMembership(workspaceId, userId);

        if (
          finalSession?.user.id !== userId ||
          !finalMembership ||
          finalMembership.role !== membership.role
        ) {
          return res.status(403).json({
            code: 'AUTHORIZATION_CHANGED',
          });
        }

        const finalState = await options.repository.get(workspaceId);

        if (!finalState || finalState.revision !== state.revision) {
          return res.status(409).json({
            code: 'STALE_REVISION',
          });
        }

        if (res.destroyed || finalSession.session.id !== proposalActor.sessionId) {
          return;
        }

        const lifecycle = validateLifecycle(result.decision, finalState);

        if (!lifecycle.allowed) {
          return res.status(409).json({
            error: {
              code: 'INVALID_TRANSITION',
              message: lifecycle.reason,
            },
          });
        }

        const stagedProposal =
          result.decision.status === 'proposal'
            ? proposalRegistry.create(proposalActor, result.decision)
            : null;

        return res.json({
          proposal: stagedProposal
            ? {
                id: stagedProposal.id,
                createdAt: stagedProposal.createdAt,
                expiresAt: stagedProposal.expiresAt,
                expectedVersion: stagedProposal.decision.expectedVersion,
              }
            : null,
          workspaceId,
          revision: state.revision,
          ...result,
          speech,
          speechError,
        });
      } catch {
        if (!controller.signal.aborted) {
          return res.status(503).json({
            code: 'AI_UNAVAILABLE',
          });
        }
      } finally {
        res.off('close', cancel);
      }
    } catch (error) {
      next(error);
    } finally {
      if (acquired) {
        active.delete(userId);
        activeRequests--;
      }
    }
  };
}
