import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

import { createDatabasePool } from '../../dist/database/pool.js';

import { PostgresSessionRepository } from '../../dist/repositories/postgres-session-repository.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.RUN_DATABASE_TESTS !== 'true') {
  throw new Error('Database tests require explicit opt-in');
}

const pool = createDatabasePool();

const repository = new PostgresSessionRepository(pool);

const surgeon = {
  id: 'run-test-surgeon',
  role: 'surgeon',
};

const admin = {
  id: 'run-test-admin',
  role: 'admin',
};

after(async () => {
  await pool.end();
});

function execute(id, type, expectedVersion, actor = surgeon, key = randomUUID()) {
  return repository.execute(id, { type, expectedVersion }, actor, key);
}

async function runs(id) {
  const result = await pool.query(
    `
    SELECT
      id,
      start_revision,
      end_revision,
      closed_at
    FROM sterile.simulation_runs
    WHERE session_id = $1
    ORDER BY start_revision
  `,
    [id],
  );

  return result.rows;
}

test('first command creates one active run', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  const records = await runs(id);

  assert.equal(records.length, 1);
  assert.equal(Number(records[0].start_revision), 0);
  assert.equal(records[0].end_revision, null);
  assert.equal(records[0].closed_at, null);
});

test('ordinary commands preserve run identity', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  const before = await runs(id);

  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);

  const after = await runs(id);

  assert.equal(after.length, 1);
  assert.equal(after[0].id, before[0].id);
});

test('reset closes previous run and creates a new one', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  await execute(id, 'reset', 1, admin);

  const records = await runs(id);

  assert.equal(records.length, 2);

  assert.equal(Number(records[0].end_revision), 2);

  assert.ok(records[0].closed_at);

  assert.equal(Number(records[1].start_revision), 2);

  assert.equal(records[1].end_revision, null);

  assert.notEqual(records[0].id, records[1].id);
});

test('reset replay does not create duplicate runs', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await execute(id, 'capture', 0);

  await execute(id, 'reset', 1, admin, key);

  const replay = await execute(id, 'reset', 1, admin, key);

  assert.equal(replay.replayed, true);
  assert.equal((await runs(id)).length, 2);
});

test('failed initial command creates no runs', async () => {
  const id = randomUUID();

  await assert.rejects(() => execute(id, 'confirm', 0), { code: 'INVALID_TRANSITION' });

  assert.equal((await runs(id)).length, 0);
});

test('stale reset cannot close active run', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  await assert.rejects(() => execute(id, 'reset', 0, admin), { code: 'STALE_REVISION' });

  const records = await runs(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].end_revision, null);
});

test('concurrent duplicate reset creates one new run', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await execute(id, 'capture', 0);

  const results = await Promise.all([
    execute(id, 'reset', 1, admin, key),
    execute(id, 'reset', 1, admin, key),
  ]);

  assert.equal(results.filter((r) => !r.replayed).length, 1);

  assert.equal(results.filter((r) => r.replayed).length, 1);

  assert.equal((await runs(id)).length, 2);
});

test('multiple resets preserve historical runs', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'reset', 1, admin);
  await execute(id, 'capture', 2);
  await execute(id, 'reset', 3, admin);

  const records = await runs(id);

  assert.equal(records.length, 3);

  assert.deepEqual(
    records.map((record) => [
      Number(record.start_revision),
      record.end_revision === null ? null : Number(record.end_revision),
    ]),
    [
      [0, 2],
      [2, 4],
      [4, null],
    ],
  );
});

test('reset as first command establishes run boundaries', async () => {
  const id = randomUUID();

  await execute(id, 'reset', 0, admin);

  const records = await runs(id);

  assert.equal(records.length, 2);

  assert.deepEqual(
    records.map((record) => [
      Number(record.start_revision),
      record.end_revision === null ? null : Number(record.end_revision),
    ]),
    [
      [0, 1],
      [1, null],
    ],
  );
});

test('run identity survives repository recreation', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  const before = await runs(id);

  const secondPool = createDatabasePool();

  try {
    const secondRepository = new PostgresSessionRepository(secondPool);

    await secondRepository.execute(
      id,
      {
        type: 'verify',
        expectedVersion: 1,
      },
      surgeon,
      randomUUID(),
    );

    const after = await runs(id);

    assert.equal(after.length, 1);
    assert.equal(after[0].id, before[0].id);
  } finally {
    await secondPool.end();
  }
});
