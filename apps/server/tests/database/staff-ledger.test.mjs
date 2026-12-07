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
  id: 'staff-test-surgeon',
  role: 'surgeon',
};

const nurse = {
  id: 'staff-test-nurse',
  role: 'nurse',
};

const admin = {
  id: 'staff-test-admin',
  role: 'admin',
};

after(async () => {
  await pool.end();
});

function execute(id, type, expectedVersion, actor = surgeon, key = randomUUID()) {
  return repository.execute(id, { type, expectedVersion }, actor, key);
}

async function conflict(id) {
  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);
}

async function pending(id) {
  await conflict(id);
  await execute(id, 'dispatch', 3);
}

async function requests(id) {
  const result = await pool.query(
    `
    SELECT *
    FROM sterile.staff_requests
    WHERE session_id = $1
    ORDER BY requested_revision
  `,
    [id],
  );

  return result.rows;
}

test('dispatch creates a persistent pending request', async () => {
  const id = randomUUID();

  await pending(id);

  const records = await requests(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'pending');
  assert.equal(records[0].requested_by, surgeon.id);
  assert.equal(Number(records[0].requested_revision), 4);
  assert.ok(records[0].requested_at);
  assert.equal(records[0].acknowledged_at, null);
});

test('acknowledgement preserves original request identity', async () => {
  const id = randomUUID();

  await pending(id);

  const before = await requests(id);

  await execute(id, 'acknowledge', 4, nurse);

  const after = await requests(id);

  assert.equal(after.length, 1);
  assert.equal(after[0].id, before[0].id);
  assert.equal(after[0].status, 'acknowledged');
  assert.equal(after[0].acknowledged_by, nurse.id);
  assert.equal(Number(after[0].acknowledged_revision), 5);
  assert.ok(after[0].acknowledged_at);
});

test('acknowledgement does not resolve implant conflict', async () => {
  const id = randomUUID();

  await pending(id);

  const result = await execute(id, 'acknowledge', 4, nurse);

  assert.equal(result.state.requests, 1);
  assert.equal(result.state.acknowledged, 1);

  assert.equal(result.state.draft.status, 'review_required');

  await assert.rejects(() => execute(id, 'confirm', 5), { code: 'INVALID_TRANSITION' });
});

test('duplicate dispatch key creates only one request', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await conflict(id);

  await execute(id, 'dispatch', 3, surgeon, key);

  const replay = await execute(id, 'dispatch', 3, surgeon, key);

  assert.equal(replay.replayed, true);
  assert.equal((await requests(id)).length, 1);
});

test('second outstanding request is rejected', async () => {
  const id = randomUUID();

  await pending(id);

  await assert.rejects(() => execute(id, 'dispatch', 4), { code: 'INVALID_TRANSITION' });

  assert.equal((await requests(id)).length, 1);
});

test('duplicate acknowledgement preserves original receipt', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await pending(id);

  await execute(id, 'acknowledge', 4, nurse, key);

  const before = await requests(id);

  const replay = await execute(id, 'acknowledge', 4, nurse, key);

  assert.equal(replay.replayed, true);

  assert.deepEqual(await requests(id), before);
});

test('unauthorized acknowledgement leaves request pending', async () => {
  const id = randomUUID();

  await pending(id);

  await assert.rejects(() => execute(id, 'acknowledge', 4, surgeon), { code: 'FORBIDDEN' });

  assert.equal((await requests(id))[0].status, 'pending');
});

test('concurrent acknowledgement commits exactly once', async () => {
  const id = randomUUID();

  await pending(id);

  const results = await Promise.allSettled([
    execute(id, 'acknowledge', 4, nurse),
    execute(id, 'acknowledge', 4, nurse),
  ]);

  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);

  const rejected = results.find((result) => result.status === 'rejected');

  assert.equal(rejected.reason.code, 'STALE_REVISION');

  assert.equal((await requests(id))[0].status, 'acknowledged');
});

test('reset cancels outstanding request', async () => {
  const id = randomUUID();

  await pending(id);

  await execute(id, 'reset', 4, admin);

  const records = await requests(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'cancelled');
  assert.equal(Number(records[0].cancelled_revision), 5);
  assert.ok(records[0].cancelled_at);

  const state = await repository.get(id);

  assert.equal(state.requests, 0);
  assert.equal(state.acknowledged, 0);
});

test('reset preserves acknowledged request history', async () => {
  const id = randomUUID();

  await pending(id);

  await execute(id, 'acknowledge', 4, nurse);

  const before = await requests(id);

  await execute(id, 'reset', 5, admin);

  assert.deepEqual(await requests(id), before);
});

test('new request after acknowledgement has independent identity', async () => {
  const id = randomUUID();

  await pending(id);

  await execute(id, 'acknowledge', 4, nurse);

  await execute(id, 'dispatch', 5);

  const records = await requests(id);

  assert.equal(records.length, 2);
  assert.equal(records[0].status, 'acknowledged');
  assert.equal(records[1].status, 'pending');

  assert.notEqual(records[0].id, records[1].id);
});

test('new run does not inherit outstanding requests', async () => {
  const id = randomUUID();

  await pending(id);

  await execute(id, 'reset', 4, admin);

  await execute(id, 'capture', 5);
  await execute(id, 'correct', 6);
  await execute(id, 'verify', 7);
  await execute(id, 'dispatch', 8);

  const records = await requests(id);

  assert.equal(records.length, 2);
  assert.equal(records[0].status, 'cancelled');
  assert.equal(records[1].status, 'pending');

  assert.notEqual(records[0].run_id, records[1].run_id);
});

test('invalid acknowledgement creates no request', async () => {
  const id = randomUUID();

  await assert.rejects(() => execute(id, 'acknowledge', 0, nurse), { code: 'INVALID_TRANSITION' });

  assert.equal((await requests(id)).length, 0);
});
