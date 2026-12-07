import type { Socket } from 'socket.io';
import { initial } from '@sterile/core';

import { parseSessionId } from '../security/session-id.js';

import { requireSimulation } from '../security/simulation-identity.js';

import type { State } from '@sterile/core';

interface SessionReader {
  get(id: string): State | undefined | Promise<State | undefined>;
}

type SubscriptionResult =
  | {
      ok: true;
      sessionId: string;
    }
  | {
      ok: false;
      code: string;
    };

export function registerSubscriptions(socket: Socket, repository: SessionReader): void {
  let queue: Promise<void> = Promise.resolve();

  let closed = false;

  socket.once('disconnect', () => {
    closed = true;
  });

  socket.on('subscribe', (input: unknown, acknowledgement?: unknown) => {
    const reply = (result: SubscriptionResult) => {
      if (!closed && typeof acknowledgement === 'function') {
        acknowledgement(result);
      }
    };

    async function subscribe() {
      if (closed || !socket.connected) return;

      try {
        requireSimulation();

        const id = parseSessionId(input);
        const targetRoom = `demo:${id}`;

        for (const room of socket.rooms) {
          if (room.startsWith('demo:') && room !== targetRoom) {
            await socket.leave(room);
          }
        }

        if (closed || !socket.connected) return;

        await socket.join(targetRoom);

        if (closed || !socket.connected) {
          await socket.leave(targetRoom);
          return;
        }

        const snapshot = (await repository.get(id)) ?? initial();

        if (closed || !socket.connected) return;

        socket.emit('state', snapshot);

        reply({
          ok: true,
          sessionId: id,
        });
      } catch {
        if (closed || !socket.connected) return;

        socket.emit('subscription_error', {
          code: 'INVALID_SUBSCRIPTION',
        });

        reply({
          ok: false,
          code: 'INVALID_SUBSCRIPTION',
        });
      }
    }

    queue = queue.then(subscribe).catch(() => {
      if (!closed) {
        socket.disconnect(true);
      }
    });
  });
}
