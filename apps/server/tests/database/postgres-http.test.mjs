import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

import { createDatabasePool } from '../../dist/database/pool.js';

import { PostgresSessionRepository } from '../../dist/repositories/postgres-session-repository.js';

import { createApplication } from '../../dist/app.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.RUN_DATABASE_TESTS !== 'true') {
  throw new Error('Database tests require RUN_DATABASE_TESTS=true');
}

process.env.NODE_ENV = 'test';
process.env.ENABLE_LOCAL_SIMULATION = 'true';

async function withServer(callback) {
  const pool = createDatabasePool();

  const repository = new PostgresSessionRepository(pool);

  const instance = createApplication({
    persistentRepository: repository,
    databaseProbe: () => pool.query('SELECT 1'),
  });

  const listening = once(instance.server, 'listening');

  instance.server.listen(0, '127.0.0.1');

  await listening;

  const base = `http://127.0.0.1:${instance.server.address().port}`;

  try {
    return await callback(base);
  } finally {
    await new Promise((resolve) => {
      instance.io.close(resolve);
    });

    await pool.end();
  }
}

async function send(base, id, key, type, expectedVersion) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (key) {
    headers['Idempotency-Key'] = key;
  }

  return fetch(`${base}/api/demo/${id}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      type,
      expectedVersion,
    }),
  });
}

test('health reports PostgreSQL persistence', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/health`);

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(body.persistence, 'postgres');
  });
});

test('persistent API requires idempotency key', async () => {
  await withServer(async (base) => {
    const response = await send(base, randomUUID(), undefined, 'capture', 0);

    assert.equal(response.status, 400);

    assert.equal((await response.json()).code, 'INVALID_IDEMPOTENCY_KEY');
  });
});

test('persistent HTTP capture and replay succeed', async () => {
  await withServer(async (base) => {
    const id = randomUUID();
    const key = randomUUID();

    const first = await send(base, id, key, 'capture', 0);

    const replay = await send(base, id, key, 'capture', 0);

    assert.equal(first.status, 200);
    assert.equal(replay.status, 200);

    assert.equal(replay.headers.get('Idempotency-Replayed'), 'true');

    assert.deepEqual(await first.json(), await replay.json());
  });
});

test('persistent state survives HTTP server recreation', async () => {
  const id = randomUUID();
  const key = randomUUID();

  let committed;

  await withServer(async (base) => {
    const response = await send(base, id, key, 'capture', 0);

    assert.equal(response.status, 200);

    committed = await response.json();
  });

  await withServer(async (base) => {
    const response = await fetch(`${base}/api/demo/${id}`);

    assert.equal(response.status, 200);

    assert.deepEqual(await response.json(), committed);

    const replay = await send(base, id, key, 'capture', 0);

    assert.equal(replay.status, 200);

    assert.equal(replay.headers.get('Idempotency-Replayed'), 'true');
  });
});
