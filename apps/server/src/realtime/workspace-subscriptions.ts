import type { Socket } from 'socket.io';
import type { SterileAuth } from '../auth/auth.js';
import type { WorkspaceAccess } from '../auth/workspace-access.js';
import type { PersistentRepository } from '../repositories/persistent-repository.js';

import { resolveSocketIdentity } from '../auth/socket-auth.js';
import { parseSessionId } from '../security/session-id.js';

export function registerWorkspaceSubscriptions(
  socket: Socket,
  auth: SterileAuth,
  access: WorkspaceAccess,
  repository: PersistentRepository,
) {
  let busy = false;

  socket.on('workspace:subscribe', async (input: unknown, acknowledgement?: unknown) => {
    if (typeof acknowledgement !== 'function') return;

    const reply = (result: object) => {
      if (socket.connected) {
        acknowledgement(result);
      }
    };

    if (busy) {
      reply({
        ok: false,
        code: 'REQUEST_IN_PROGRESS',
      });
      return;
    }

    busy = true;

    try {
      const userId = await resolveSocketIdentity(socket, auth);

      if (!userId || userId !== socket.data.userId) {
        reply({
          ok: false,
          code: 'UNAUTHENTICATED',
        });

        socket.disconnect(true);
        return;
      }

      let sessionId: string;

      try {
        sessionId = parseSessionId(input);
      } catch {
        reply({
          ok: false,
          code: 'INVALID_SESSION',
        });
        return;
      }

      const membership = await access.getMembership(sessionId, userId);

      if (!membership) {
        reply({
          ok: false,
          code: 'FORBIDDEN',
        });
        return;
      }

      const state = await repository.get(sessionId);

      if (!state) {
        reply({
          ok: false,
          code: 'SESSION_NOT_FOUND',
        });
        return;
      }

      if (!socket.connected) return;

      reply({
        ok: true,
        sessionId,
        role: membership.role,
        state,
      });
    } catch {
      reply({
        ok: false,
        code: 'SUBSCRIPTION_FAILED',
      });
    } finally {
      busy = false;
    }
  });
}
