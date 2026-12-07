import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

import { io as createClient } from 'socket.io-client';

import { createApplication } from '../dist/app.js';

process.env.NODE_ENV = 'test';
process.env.ENABLE_LOCAL_SIMULATION = 'true';

async function withServer(callback) {
  const instance = createApplication();

  const listening = once(instance.server, 'listening');

  instance.server.listen(0, '127.0.0.1');

  await listening;

  const base = `http://127.0.0.1:${instance.server.address().port}`;

  try {
    await callback(base);
  } finally {
    await new Promise((resolve) => {
      instance.io.close(resolve);
    });
  }
}

function send(base, id, key, command) {
  return fetch(`${base}/api/demo/${id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
    },
    body: JSON.stringify(command),
  });
}

const capture = {
  type: 'capture',
  expectedVersion: 0,
};

test('HTTP retry returns original response', async () => {
  await withServer(async (base) => {
    const id = randomUUID();
    const key = randomUUID();

    const first = await send(base, id, key, capture);

    const second = await send(base, id, key, capture);

    assert.equal(first.status, 200);
    assert.equal(second.status, 200);

    assert.equal(first.headers.get('Idempotency-Replayed'), 'false');

    assert.equal(second.headers.get('Idempotency-Replayed'), 'true');

    assert.deepEqual(await first.json(), await second.json());
  });
});

test('concurrent duplicate requests commit only once', async () => {
  await withServer(async (base) => {
    const id = randomUUID();
    const key = randomUUID();

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => send(base, id, key, capture)),
    );

    assert.ok(responses.every((response) => response.status === 200));

    const originals = responses.filter(
      (response) => response.headers.get('Idempotency-Replayed') === 'false',
    );

    assert.equal(originals.length, 1);

    const snapshot = await fetch(`${base}/api/demo/${id}`);

    assert.equal((await snapshot.json()).revision, 1);
  });
});

test('reusing key for different command returns 409', async () => {
  await withServer(async (base) => {
    const id = randomUUID();
    const key = randomUUID();

    const first = await send(base, id, key, capture);

    assert.equal(first.status, 200);

    const conflict = await send(base, id, key, {
      type: 'verify',
      expectedVersion: 1,
    });

    assert.equal(conflict.status, 409);

    assert.equal((await conflict.json()).code, 'IDEMPOTENCY_CONFLICT');
  });
});

test('invalid HTTP idempotency key returns 400', async () => {
  await withServer(async (base) => {
    const response = await send(base, randomUUID(), 'invalid-key', capture);

    assert.equal(response.status, 400);

    assert.equal((await response.json()).code, 'INVALID_IDEMPOTENCY_KEY');
  });
});

test('HTTP replay does not broadcast a second mutation', async () => {
  await withServer(async (base) => {
    const id = randomUUID();
    const key = randomUUID();

    const socket = createClient(base, {
      autoConnect: false,
      transports: ['websocket'],
      reconnection: false,
    });

    try {
      const connected = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Connection timeout')), 3000);

        socket.once('connect', () => {
          clearTimeout(timer);
          resolve();
        });

        socket.once('connect_error', (error) => {
          clearTimeout(timer);
          reject(error);
        });
      });

      socket.connect();

      await connected;

      const subscription = await socket.timeout(3000).emitWithAck('subscribe', id);

      assert.equal(subscription.ok, true);

      const revisions = [];

      socket.on('state', (state) => {
        revisions.push(state.revision);
      });

      const first = await send(base, id, key, capture);

      assert.equal(first.status, 200);

      const replay = await send(base, id, key, capture);

      assert.equal(replay.status, 200);

      assert.equal(replay.headers.get('Idempotency-Replayed'), 'true');

      // A subscription acknowledgement acts as
      // an ordering barrier on this connection.
      const result = await socket.timeout(3000).emitWithAck('subscribe', id);

      assert.equal(result.ok, true);

      // One committed broadcast and one explicit
      // subscription snapshot. No replay broadcast.
      assert.deepEqual(revisions, [1, 1]);
    } finally {
      socket.disconnect();
    }
  });
});
