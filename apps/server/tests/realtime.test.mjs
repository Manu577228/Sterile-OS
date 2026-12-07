import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

import { io as createClient } from 'socket.io-client';

import { createApplication } from '../dist/app.js';

process.env.NODE_ENV = 'test';
process.env.ENABLE_LOCAL_SIMULATION = 'true';

const TIMEOUT = 3000;

function waitForEvent(socket, event, predicate = () => true) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timeout waiting for ${event}`));
    }, TIMEOUT);

    function handler(data) {
      if (!predicate(data)) return;

      cleanup();
      resolve(data);
    }

    function cleanup() {
      clearTimeout(timer);
      socket.off(event, handler);
    }

    socket.on(event, handler);
  });
}

async function withServer(callback) {
  const instance = createApplication();
  const clients = [];

  const listening = once(instance.server, 'listening');

  instance.server.listen(0, '127.0.0.1');
  await listening;

  const base = `http://127.0.0.1:${instance.server.address().port}`;

  async function connect() {
    const socket = createClient(base, {
      autoConnect: false,
      transports: ['websocket'],
      reconnection: false,
      timeout: TIMEOUT,
    });

    clients.push(socket);

    const connected = waitForEvent(socket, 'connect');

    socket.connect();

    await connected;

    return socket;
  }

  try {
    await callback({
      base,
      connect,
      instance,
      clients,
    });
  } finally {
    for (const socket of clients) {
      socket.disconnect();
    }

    await new Promise((resolve) => {
      instance.io.close(resolve);
    });
  }
}

async function subscribe(socket, id) {
  const snapshot = waitForEvent(socket, 'state');

  const acknowledgement = await socket.timeout(TIMEOUT).emitWithAck('subscribe', id);

  assert.equal(acknowledgement.ok, true);
  assert.equal(acknowledgement.sessionId, id);

  return snapshot;
}

async function send(base, id, type, expectedVersion) {
  return fetch(`${base}/api/demo/${id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type,
      expectedVersion,
    }),
  });
}

// --------------------------------------------------
// INITIAL SYNCHRONIZATION
// --------------------------------------------------

test('subscription receives initial snapshot', async () => {
  await withServer(async ({ connect }) => {
    const socket = await connect();

    const state = await subscribe(socket, randomUUID());

    assert.equal(state.revision, 0);
    assert.equal(state.draft, null);
  });
});

test('subscription receives existing committed state', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();

    const response = await send(base, id, 'capture', 0);

    assert.equal(response.status, 200);

    const committed = await response.json();
    const socket = await connect();

    const snapshot = await subscribe(socket, id);

    assert.deepEqual(snapshot, committed);
  });
});

// --------------------------------------------------
// AUTHORITATIVE BROADCASTS
// --------------------------------------------------

test('successful HTTP command broadcasts committed snapshot', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();
    const socket = await connect();

    await subscribe(socket, id);

    const update = waitForEvent(socket, 'state', (state) => state.revision === 1);

    const response = await send(base, id, 'capture', 0);

    assert.equal(response.status, 200);

    assert.deepEqual(await update, await response.json());
  });
});

test('multiple clients receive identical state', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();

    const a = await connect();
    const b = await connect();

    await subscribe(a, id);
    await subscribe(b, id);

    const updateA = waitForEvent(a, 'state');
    const updateB = waitForEvent(b, 'state');

    const response = await send(base, id, 'capture', 0);

    assert.equal(response.status, 200);

    const committed = await response.json();

    assert.deepEqual(await updateA, committed);
    assert.deepEqual(await updateB, committed);
  });
});

test('rejected command does not broadcast state', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();
    const socket = await connect();

    await subscribe(socket, id);

    const received = [];

    socket.on('state', (state) => {
      received.push(state.revision);
    });

    const rejected = await send(base, id, 'confirm', 0);

    assert.equal(rejected.status, 409);

    const accepted = waitForEvent(socket, 'state', (state) => state.revision === 1);

    const response = await send(base, id, 'capture', 0);

    assert.equal(response.status, 200);

    await accepted;

    assert.deepEqual(received, [1]);
  });
});

test('successful commands broadcast ordered revisions', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();
    const socket = await connect();

    await subscribe(socket, id);

    const revisions = [];

    socket.on('state', (state) => {
      revisions.push(state.revision);
    });

    let revision = 0;

    for (const type of ['capture', 'correct', 'verify', 'dispatch', 'acknowledge']) {
      const expected = revision + 1;

      const update = waitForEvent(socket, 'state', (state) => state.revision === expected);

      const response = await send(base, id, type, revision);

      assert.equal(response.status, 200);

      revision = (await update).revision;
    }

    assert.deepEqual(revisions, [1, 2, 3, 4, 5]);
  });
});

// --------------------------------------------------
// SESSION ISOLATION
// --------------------------------------------------

test('socket receives no cross-session broadcasts', async () => {
  await withServer(async ({ base, connect, instance }) => {
    const a = randomUUID();
    const b = randomUUID();

    const socket = await connect();

    await subscribe(socket, a);

    const rooms = instance.io.sockets.sockets.get(socket.id).rooms;

    assert.equal(rooms.has(`demo:${a}`), true);
    assert.equal(rooms.has(`demo:${b}`), false);

    const received = [];

    socket.on('state', (state) => {
      received.push(state.revision);
    });

    const other = await send(base, b, 'capture', 0);

    assert.equal(other.status, 200);

    const update = waitForEvent(socket, 'state');

    const own = await send(base, a, 'capture', 0);

    assert.equal(own.status, 200);

    await update;

    assert.deepEqual(received, [1]);
  });
});

test('switching session removes previous room', async () => {
  await withServer(async ({ connect, instance }) => {
    const a = randomUUID();
    const b = randomUUID();

    const socket = await connect();

    await subscribe(socket, a);
    await subscribe(socket, b);

    const serverSocket = instance.io.sockets.sockets.get(socket.id);

    assert.equal(serverSocket.rooms.has(`demo:${a}`), false);

    assert.equal(serverSocket.rooms.has(`demo:${b}`), true);
  });
});

test('rapid subscription requests leave only final room', async () => {
  await withServer(async ({ connect, instance }) => {
    const socket = await connect();

    const ids = Array.from({ length: 10 }, () => randomUUID());

    const results = await Promise.all(
      ids.map((id) => socket.timeout(TIMEOUT).emitWithAck('subscribe', id)),
    );

    assert.ok(results.every((result) => result.ok));

    const rooms = [...instance.io.sockets.sockets.get(socket.id).rooms].filter((room) =>
      room.startsWith('demo:'),
    );

    assert.deepEqual(rooms, [`demo:${ids.at(-1)}`]);
  });
});

test('invalid subscription identifier is rejected', async () => {
  await withServer(async ({ connect }) => {
    const socket = await connect();

    const error = waitForEvent(socket, 'subscription_error');

    const result = await socket.timeout(TIMEOUT).emitWithAck('subscribe', '../admin');

    assert.equal(result.ok, false);

    assert.equal((await error).code, 'INVALID_SUBSCRIPTION');
  });
});

// --------------------------------------------------
// RECONNECTION AND RECOVERY
// --------------------------------------------------

test('reconnected client receives latest committed state', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();

    const first = await connect();

    await subscribe(first, id);

    first.disconnect();

    const response = await send(base, id, 'capture', 0);

    assert.equal(response.status, 200);

    const second = await connect();

    const snapshot = await subscribe(second, id);

    assert.equal(snapshot.revision, 1);
    assert.equal(snapshot.draft.size, 4);
  });
});

test('reset broadcasts increasing revision and retained history', async () => {
  await withServer(async ({ base, connect }) => {
    const id = randomUUID();
    const socket = await connect();

    await subscribe(socket, id);

    const captured = waitForEvent(socket, 'state', (state) => state.revision === 1);

    const captureResponse = await send(base, id, 'capture', 0);

    assert.equal(captureResponse.status, 200);

    const previous = await captured;

    const resetEvent = waitForEvent(socket, 'state', (state) => state.revision === 2);

    const resetResponse = await send(base, id, 'reset', 1);

    assert.equal(resetResponse.status, 200);

    const reset = await resetEvent;

    assert.equal(reset.draft, null);

    for (const event of previous.events) {
      assert.ok(reset.events.includes(event));
    }
  });
});

// --------------------------------------------------
// SIMULATION RESTRICTIONS
// --------------------------------------------------

test('disabled simulation rejects WebSocket handshake', async () => {
  process.env.ENABLE_LOCAL_SIMULATION = 'false';

  try {
    await withServer(async ({ base, clients }) => {
      const socket = createClient(base, {
        autoConnect: false,
        transports: ['websocket'],
        reconnection: false,
        timeout: TIMEOUT,
      });

      clients.push(socket);

      const rejected = waitForEvent(socket, 'connect_error');

      socket.connect();

      await rejected;

      assert.equal(socket.connected, false);
    });
  } finally {
    process.env.ENABLE_LOCAL_SIMULATION = 'true';
  }
});
