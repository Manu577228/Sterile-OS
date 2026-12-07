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
  id: 'ledger-test-surgeon',
  role: 'surgeon',
};

const admin = {
  id: 'ledger-test-admin',
  role: 'admin',
};

const nurse = {
  id: 'ledger-test-nurse',
  role: 'nurse',
};

after(async () => {
  await pool.end();
});

function execute(id, type, expectedVersion, actor = surgeon, key = randomUUID()) {
  return repository.execute(id, { type, expectedVersion }, actor, key);
}

async function ledger(id) {
  const result = await pool.query(
    `
    SELECT
      i.id,
      i.run_id,
      i.version,
      i.size,
      i.lot,
      i.status,
      i.created_revision,
      i.documented_at,
      i.superseded_at,
      r.start_revision
    FROM sterile.implant_records i
    JOIN sterile.simulation_runs r
      ON r.id = i.run_id
     AND r.session_id = i.session_id
    WHERE i.session_id = $1
    ORDER BY r.start_revision, i.version
  `,
    [id],
  );

  return result.rows;
}

test('capture creates a relational implant record', async () => {
  const id = randomUUID();

  const result = await execute(id, 'capture', 0);

  const records = await ledger(id);

  assert.equal(records.length, 1);

  assert.equal(records[0].version, result.state.draft.version);

  assert.equal(records[0].size, 4);
  assert.equal(records[0].lot, '8842-A');
  assert.equal(records[0].status, 'draft');
  assert.equal(Number(records[0].created_revision), 1);
});

test('correction preserves previous implant version', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);

  const records = await ledger(id);

  assert.equal(records.length, 2);

  assert.equal(records[0].size, 4);
  assert.equal(records[0].lot, '8842-A');
  assert.equal(records[0].status, 'superseded');
  assert.ok(records[0].superseded_at);

  assert.equal(records[1].size, 5);
  assert.equal(records[1].lot, '8849-B');

  assert.ok(records[1].version > records[0].version);

  assert.equal(records[0].run_id, records[1].run_id);
});

test('verification updates the existing implant record', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);

  const before = await ledger(id);

  await execute(id, 'verify', 1);

  const after = await ledger(id);

  assert.equal(after.length, 1);

  assert.equal(before[0].id, after[0].id);

  assert.equal(after[0].status, 'pending_confirmation');
});

test('confirmation records documentation timestamp', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'verify', 1);
  await execute(id, 'confirm', 2);

  const records = await ledger(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'documented');
  assert.ok(records[0].documented_at);
});

test('material conflict remains in relational ledger', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);

  const records = await ledger(id);

  assert.equal(records.length, 2);

  assert.equal(records[1].status, 'review_required');

  assert.equal(records[1].documented_at, null);
});

test('rejected confirmation leaves ledger unchanged', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);

  const before = await ledger(id);

  await assert.rejects(() => execute(id, 'confirm', 3), { code: 'INVALID_TRANSITION' });

  assert.deepEqual(await ledger(id), before);
});

test('nurse acknowledgement cannot clear ledger conflict', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);
  await execute(id, 'dispatch', 3);

  await execute(id, 'acknowledge', 4, nurse);

  const records = await ledger(id);

  assert.equal(records[1].status, 'review_required');

  assert.equal(records[1].documented_at, null);
});

test('idempotent capture creates one implant record', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await execute(id, 'capture', 0, surgeon, key);

  const replay = await execute(id, 'capture', 0, surgeon, key);

  assert.equal(replay.replayed, true);
  assert.equal((await ledger(id)).length, 1);
});

test('duplicate concurrent capture creates one implant version', async () => {
  const id = randomUUID();
  const key = randomUUID();

  const results = await Promise.all([
    execute(id, 'capture', 0, surgeon, key),
    execute(id, 'capture', 0, surgeon, key),
  ]);

  assert.equal(results.filter((result) => !result.replayed).length, 1);

  assert.equal((await ledger(id)).length, 1);
});

test('reset abandons unfinished implant without deleting it', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'reset', 1, admin);

  const records = await ledger(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'abandoned');
});

test('reset preserves documented implant history', async () => {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'verify', 1);
  await execute(id, 'confirm', 2);

  const before = await ledger(id);

  await execute(id, 'reset', 3, admin);

  assert.deepEqual(await ledger(id), before);
});

test('new run can create an independent implant version', async () => {
  const id = randomUUID();

  const first = await execute(id, 'capture', 0);

  await execute(id, 'reset', 1, admin);

  const second = await execute(id, 'capture', 2);

  const records = await ledger(id);

  assert.equal(records.length, 2);
  assert.equal(records[0].status, 'abandoned');
  assert.equal(records[1].status, 'draft');

  assert.notEqual(records[0].run_id, records[1].run_id);

  assert.equal(records[0].version, first.state.draft.version);

  assert.equal(records[1].version, second.state.draft.version);
});

test('invalid initial command creates no implant records', async () => {
  const id = randomUUID();

  await assert.rejects(() => execute(id, 'confirm', 0), { code: 'INVALID_TRANSITION' });

  assert.equal((await ledger(id)).length, 0);
});
