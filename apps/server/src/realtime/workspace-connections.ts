import type { Server } from 'socket.io';

import type { SterileAuth } from '../auth/auth.js';
import type { WorkspaceAccess } from '../auth/workspace-access.js';
import type { PersistentRepository } from '../repositories/persistent-repository.js';

import { resolveSocketIdentity } from '../auth/socket-auth.js';
import { registerWorkspaceSubscriptions } from './workspace-subscriptions.js';

export function registerWorkspaceConnections(
  io: Server,
  auth: SterileAuth,
  origin: string,
  access: WorkspaceAccess,
  repository: PersistentRepository,
) {
  const namespace = io.of('/workspace');

  namespace.use(async (socket, next) => {
    try {
      const requestOrigin = socket.request.headers.origin;

      if (requestOrigin !== undefined && requestOrigin !== origin) {
        next(new Error('FORBIDDEN'));
        return;
      }

      const userId = await resolveSocketIdentity(socket, auth);

      if (!userId) {
        next(new Error('UNAUTHENTICATED'));
        return;
      }

      socket.data.userId = userId;

      next();
    } catch {
      next(new Error('AUTHENTICATION_FAILED'));
    }
  });

  namespace.on('connection', (socket) => {
    registerWorkspaceSubscriptions(socket, auth, access, repository);

    socket.emit('workspace_connected', {
      authenticated: true,
    });
  });

  return namespace;
}
