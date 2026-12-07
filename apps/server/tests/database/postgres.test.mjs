import test, { after } from 'node:test';

import assert from 'node:assert/strict';

import { randomUUID } from 'node:crypto';

import dotenv from 'dotenv';

import { fileURLToPath } from 'node:url';

import { createDatabasePool } from '../../dist/database/pool.js';

import { PostgresSessionRepository } from '../../dist/repositories/postgres-session-repository.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.RUN_DATABASE_TESTS !== 'true') {
  throw new Error('Database tests require RUN_DATABASE_TESTS=true');
}

const pool = createDatabasePool();

const repository = new PostgresSessionRepository(pool);

const surgeon = {
  id: 'integration-test-surgeon',
  role: 'surgeon',
};

const agent = {
  id: 'integration-test-agent',
  role: 'agent',
};

const nurse = {
  id: 'integration-test-nurse',
  role: 'nurse',
};

const admin = {
  id: 'integration-test-admin',
  role: 'admin',
};

after(async () => {
  await pool.end();
});

function execute(id, type, expectedVersion, key = randomUUID(), actor = surgeon) {
  return repository.execute(
    id,
    {
      type,
      expectedVersion,
    },
    actor,
    key,
  );
}

async function counts(id) {
  const result = await pool.query(
    `
    SELECT
      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_sessions
        WHERE id = $1
      ) AS sessions,
      (
        SELECT COUNT(*)::integer
        FROM sterile.audit_events
        WHERE session_id = $1
      ) AS audit,
      (
        SELECT COUNT(*)::integer
        FROM sterile.idempotency_keys
        WHERE session_id = $1
      ) AS idempotency
    `,
    [id],
  );

  return result.rows[0];
}

test('Neon PostgreSQL connection is available', async () => {
  const result = await pool.query('SELECT 1 AS value');

  assert.equal(result.rows[0].value, 1);
});

test('unknown session returns undefined', async () => {
  assert.equal(await repository.get(randomUUID()), undefined);
});

test('capture persists state, audit and key atomically', async () => {
  const id = randomUUID();

  const result = await execute(id, 'capture', 0);

  assert.equal(result.replayed, false);
  assert.equal(result.state.revision, 1);
  assert.equal(result.state.draft.size, 4);

  assert.deepEqual(await repository.get(id), result.state);

  assert.deepEqual(await counts(id), {
    sessions: 1,
    audit: 1,
    idempotency: 1,
  });
});

test('persistent retry returns original committed result', async () => {
  const id = randomUUID();
  const key = randomUUID();

  const first = await execute(id, 'capture', 0, key);

  const replay = await execute(id, 'capture', 0, key);

  assert.equal(first.replayed, false);
  assert.equal(replay.replayed, true);

  assert.deepEqual(first.state, replay.state);

  assert.deepEqual(await counts(id), {
    sessions: 1,
    audit: 1,
    idempotency: 1,
  });
});

test('reusing key for another command is rejected', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await execute(id, 'capture', 0, key);

  await assert.rejects(() => execute(id, 'verify', 1, key), { code: 'IDEMPOTENCY_CONFLICT' });

  assert.equal((await repository.get(id)).revision, 1);
});

test('failed initial command rolls back session creation', async () => {
  const id = randomUUID();

  await assert.rejects(() => execute(id, 'confirm', 0), { code: 'INVALID_TRANSITION' });

  assert.deepEqual(await counts(id), {
    sessions: 0,
    audit: 0,
    idempotency: 0,
  });
});

test('stale transaction does not persist partial records', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  await assert.rejects(() => execute(id, 'verify', 0), { code: 'STALE_REVISION' });

  assert.deepEqual(await counts(id), {
    sessions: 1,
    audit: 1,
    idempotency: 1,
  });
});

test('unauthorized agent cannot independently confirm', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'verify', 1);

  await assert.rejects(() => execute(id, 'confirm', 2, randomUUID(), agent), { code: 'FORBIDDEN' });

  const current = await repository.get(id);

  assert.equal(current.revision, 2);

  assert.equal(current.draft.status, 'pending_confirmation');
});

test('concurrent different keys cannot both commit', async () => {
  const id = randomUUID();

  const results = await Promise.allSettled([execute(id, 'capture', 0), execute(id, 'capture', 0)]);

  const fulfilled = results.filter((result) => result.status === 'fulfilled');

  const rejected = results.filter((result) => result.status === 'rejected');

  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);

  assert.equal(rejected[0].reason.code, 'STALE_REVISION');

  assert.deepEqual(await counts(id), {
    sessions: 1,
    audit: 1,
    idempotency: 1,
  });
});

test('concurrent duplicate keys commit only once', async () => {
  const id = randomUUID();
  const key = randomUUID();

  const results = await Promise.all(
    Array.from({ length: 5 }, () => execute(id, 'capture', 0, key)),
  );

  assert.equal(results.filter((result) => !result.replayed).length, 1);

  assert.equal(results.filter((result) => result.replayed).length, 4);

  assert.deepEqual(await counts(id), {
    sessions: 1,
    audit: 1,
    idempotency: 1,
  });
});

test('replay does not restore an older session revision', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await execute(id, 'capture', 0, key);
  await execute(id, 'verify', 1);

  const replay = await execute(id, 'capture', 0, key);

  assert.equal(replay.replayed, true);
  assert.equal(replay.state.revision, 1);

  assert.equal((await repository.get(id)).revision, 2);
});

test('synthetic material conflict blocks documentation', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);

  await assert.rejects(() => execute(id, 'confirm', 3), { code: 'INVALID_TRANSITION' });

  const current = await repository.get(id);

  assert.equal(current.revision, 3);

  assert.equal(current.draft.status, 'review_required');

  assert.deepEqual(await counts(id), {
    sessions: 1,
    audit: 3,
    idempotency: 3,
  });
});

test('nurse acknowledgement does not clear material conflict', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);
  await execute(id, 'dispatch', 3);

  const result = await execute(id, 'acknowledge', 4, randomUUID(), nurse);

  assert.equal(result.state.acknowledged, 1);

  assert.equal(result.state.draft.status, 'review_required');
});

test('reset preserves historical audit records', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  await execute(id, 'reset', 1, randomUUID(), admin);

  const history = await pool.query(
    `
    SELECT revision, action
    FROM sterile.audit_events
    WHERE session_id = $1
    ORDER BY revision
    `,
    [id],
  );

  assert.deepEqual(
    history.rows.map((row) => [Number(row.revision), row.action]),
    [
      [1, 'capture'],
      [2, 'reset'],
    ],
  );

  const current = await repository.get(id);

  assert.equal(current.revision, 2);
  assert.equal(current.draft, null);
});

test('new repository and pool recover persisted state', async () => {
  const id = randomUUID();
  const key = randomUUID();

  const original = await execute(id, 'capture', 0, key);

  const secondPool = createDatabasePool();

  try {
    const secondRepository = new PostgresSessionRepository(secondPool);

    assert.deepEqual(await secondRepository.get(id), original.state);

    const replay = await secondRepository.execute(
      id,
      {
        type: 'capture',
        expectedVersion: 0,
      },
      surgeon,
      key,
    );

    assert.equal(replay.replayed, true);

    assert.deepEqual(replay.state, original.state);
  } finally {
    await secondPool.end();
  }
});
