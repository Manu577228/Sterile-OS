import type { Socket } from 'socket.io';
import { fromNodeHeaders } from 'better-auth/node';
import type { SterileAuth } from './auth.js';

export async function resolveSocketIdentity(
  socket: Socket,
  auth: SterileAuth,
): Promise<string | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(socket.request.headers),
  });

  return session?.user.id ?? null;
}
