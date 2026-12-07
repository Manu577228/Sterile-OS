import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

import { createApplication } from '../dist/app.js';

process.env.NODE_ENV = 'test';
process.env.ENABLE_LOCAL_SIMULATION = 'true';

async function withServer(callback) {
  const instance = createApplication();

  const listening = once(instance.server, 'listening');

  instance.server.listen(0, '127.0.0.1');

  await listening;

  const port = instance.server.address().port;

  const base = `http://127.0.0.1:${port}`;

  try {
    await callback(base, instance);
  } finally {
    await new Promise((resolve) => {
      instance.io.close(resolve);
    });
  }
}

async function send(base, id, command) {
  return fetch(`${base}/api/demo/${id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
}

async function load(base, id) {
  const response = await fetch(`${base}/api/demo/${id}`);

  assert.equal(response.status, 200);

  return response.json();
}

test('health endpoint reports memory persistence', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/health`);

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.status, 'ok');
    assert.equal(data.persistence, 'memory');
  });
});

test('new session returns initial state', async () => {
  await withServer(async (base) => {
    const state = await load(base, randomUUID());

    assert.equal(state.revision, 0);
    assert.equal(state.draft, null);
  });
});

test('HTTP capture commits transaction', async () => {
  await withServer(async (base) => {
    const id = randomUUID();

    const response = await send(base, id, {
      type: 'capture',
      expectedVersion: 0,
    });

    assert.equal(response.status, 200);

    const state = await response.json();

    assert.equal(state.revision, 1);
    assert.equal(state.draft.size, 4);

    assert.deepEqual(await load(base, id), state);
  });
});

test('invalid command returns 400', async () => {
  await withServer(async (base) => {
    const response = await send(base, randomUUID(), {
      type: 'override_safety',
      expectedVersion: 0,
    });

    assert.equal(response.status, 400);

    assert.equal((await response.json()).code, 'INVALID_COMMAND');
  });
});

test('invalid session identifier returns 400', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/demo/invalid-session`);

    assert.equal(response.status, 400);

    assert.equal((await response.json()).code, 'INVALID_SESSION');
  });
});

test('stale revision returns 409', async () => {
  await withServer(async (base) => {
    const id = randomUUID();

    await send(base, id, {
      type: 'capture',
      expectedVersion: 0,
    });

    const response = await send(base, id, {
      type: 'verify',
      expectedVersion: 0,
    });

    assert.equal(response.status, 409);

    assert.equal((await response.json()).code, 'STALE_REVISION');
  });
});

test('invalid transition returns structured error', async () => {
  await withServer(async (base) => {
    const response = await send(base, randomUUID(), {
      type: 'confirm',
      expectedVersion: 0,
    });

    assert.equal(response.status, 409);

    assert.equal((await response.json()).code, 'INVALID_TRANSITION');
  });
});

test('malformed JSON returns 400', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/demo/${randomUUID()}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: '{"type":',
    });

    assert.equal(response.status, 400);
  });
});

test('oversized payload returns 413', async () => {
  await withServer(async (base) => {
    const response = await send(base, randomUUID(), {
      type: 'capture',
      expectedVersion: 0,
      data: 'x'.repeat(20000),
    });

    assert.equal(response.status, 413);
  });
});

test('privilege injection is rejected', async () => {
  await withServer(async (base) => {
    const id = randomUUID();

    const response = await send(base, id, {
      type: 'capture',
      expectedVersion: 0,
      role: 'admin',
    });

    assert.equal(response.status, 400);

    assert.equal((await load(base, id)).revision, 0);
  });
});

test('concurrent commands cannot both commit', async () => {
  await withServer(async (base) => {
    const id = randomUUID();

    const command = {
      type: 'capture',
      expectedVersion: 0,
    };

    const responses = await Promise.all([send(base, id, command), send(base, id, command)]);

    assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);

    assert.equal((await load(base, id)).revision, 1);
  });
});

test('HTTP safety conflict blocks confirmation', async () => {
  await withServer(async (base) => {
    const id = randomUUID();

    let revision = 0;

    for (const type of ['capture', 'correct', 'verify']) {
      const response = await send(base, id, {
        type,
        expectedVersion: revision,
      });

      assert.equal(response.status, 200);

      revision = (await response.json()).revision;
    }

    const before = await load(base, id);

    assert.equal(before.draft.status, 'review_required');

    const rejected = await send(base, id, {
      type: 'confirm',
      expectedVersion: revision,
    });

    assert.equal(rejected.status, 409);

    assert.deepEqual(await load(base, id), before);
  });
});

test('independent HTTP sessions remain isolated', async () => {
  await withServer(async (base) => {
    const a = randomUUID();
    const b = randomUUID();

    await send(base, a, {
      type: 'capture',
      expectedVersion: 0,
    });

    assert.equal((await load(base, a)).revision, 1);

    assert.equal((await load(base, b)).revision, 0);
  });
});

test('unexpected browser origin rejected', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/demo/${randomUUID()}`, {
      headers: {
        Origin: 'https://untrusted.example',
      },
    });

    assert.equal(response.status, 403);
  });
});

test('disabled simulation rejects HTTP access', async () => {
  process.env.ENABLE_LOCAL_SIMULATION = 'false';

  try {
    await withServer(async (base) => {
      const response = await fetch(`${base}/api/demo/${randomUUID()}`);

      assert.equal(response.status, 403);

      assert.equal((await response.json()).code, 'SIMULATION_DISABLED');
    });
  } finally {
    process.env.ENABLE_LOCAL_SIMULATION = 'true';
  }
});
