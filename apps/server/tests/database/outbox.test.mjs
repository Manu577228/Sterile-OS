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
  id: 'outbox-test-surgeon',
  role: 'surgeon',
};

const nurse = {
  id: 'outbox-test-nurse',
  role: 'nurse',
};

const admin = {
  id: 'outbox-test-admin',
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

async function events(id) {
  const result = await pool.query(
    `
    SELECT
      o.*,
      a.revision AS audit_revision,
      a.action AS audit_action
    FROM sterile.outbox_events o
    JOIN sterile.audit_events a
      ON a.id = o.audit_event_id
    WHERE a.session_id = $1
    ORDER BY a.revision
  `,
    [id],
  );

  return result.rows;
}

test('dispatch creates a durable notification job', async () => {
  const id = randomUUID();

  await pending(id);

  const records = await events(id);

  assert.equal(records.length, 1);

  const event = records[0];

  assert.equal(event.event_type, 'staff.review_requested');

  assert.equal(event.status, 'pending');
  assert.equal(event.attempts, 0);
  assert.equal(Number(event.audit_revision), 4);
  assert.equal(event.audit_action, 'dispatch');
  assert.ok(event.available_at);
  assert.equal(event.delivered_at, null);

  assert.equal(event.payload.sessionId, id);
  assert.equal(event.payload.synthetic, true);
  assert.equal(event.payload.schemaVersion, 1);
});

test('outbox references the actual staff request', async () => {
  const id = randomUUID();

  await pending(id);

  const records = await events(id);

  const result = await pool.query(
    `
    SELECT id, run_id, requested_revision
    FROM sterile.staff_requests
    WHERE session_id = $1
  `,
    [id],
  );

  const request = result.rows[0];
  const payload = records[0].payload;

  assert.equal(payload.requestId, request.id);
  assert.equal(payload.runId, request.run_id);

  assert.equal(payload.requestedRevision, Number(request.requested_revision));
});

test('ordinary implant commands create no notification jobs', async () => {
  const id = randomUUID();

  await conflict(id);

  assert.equal((await events(id)).length, 0);
});

test('dispatch replay does not duplicate notification', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await conflict(id);

  await execute(id, 'dispatch', 3, surgeon, key);

  const before = await events(id);

  const replay = await execute(id, 'dispatch', 3, surgeon, key);

  assert.equal(replay.replayed, true);

  assert.deepEqual(await events(id), before);
});

test('concurrent duplicate dispatch creates one notification', async () => {
  const id = randomUUID();
  const key = randomUUID();

  await conflict(id);

  const results = await Promise.all([
    execute(id, 'dispatch', 3, surgeon, key),
    execute(id, 'dispatch', 3, surgeon, key),
  ]);

  assert.equal(results.filter((r) => !r.replayed).length, 1);

  assert.equal((await events(id)).length, 1);
});

test('rejected duplicate dispatch does not create another job', async () => {
  const id = randomUUID();

  await pending(id);

  const before = await events(id);

  await assert.rejects(() => execute(id, 'dispatch', 4), { code: 'INVALID_TRANSITION' });

  assert.deepEqual(await events(id), before);
});

test('acknowledgement suppresses pending notification', async () => {
  const id = randomUUID();

  await pending(id);
  await execute(id, 'acknowledge', 4, nurse);

  const records = await events(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'failed');

  assert.equal(records[0].last_error_code, 'REQUEST_CLOSED');

  assert.equal(records[0].attempts, 0);
  assert.equal(records[0].delivered_at, null);
});

test('reset suppresses pending notification', async () => {
  const id = randomUUID();

  await pending(id);
  await execute(id, 'reset', 4, admin);

  const records = await events(id);

  assert.equal(records.length, 1);
  assert.equal(records[0].status, 'failed');

  assert.equal(records[0].last_error_code, 'REQUEST_CLOSED');
});

test('new request has independent notification identity', async () => {
  const id = randomUUID();

  await pending(id);
  await execute(id, 'acknowledge', 4, nurse);
  await execute(id, 'dispatch', 5);

  const records = await events(id);

  assert.equal(records.length, 2);
  assert.equal(records[0].status, 'failed');
  assert.equal(records[1].status, 'pending');

  assert.notEqual(records[0].id, records[1].id);

  assert.notEqual(records[0].payload.requestId, records[1].payload.requestId);
});

test('unauthorized dispatch creates no notification', async () => {
  const id = randomUUID();

  await conflict(id);

  await assert.rejects(() => execute(id, 'dispatch', 3, nurse), { code: 'FORBIDDEN' });

  assert.equal((await events(id)).length, 0);
});

test('notification survives database pool recreation', async () => {
  const id = randomUUID();

  await pending(id);

  const before = await events(id);

  const secondPool = createDatabasePool();

  try {
    const result = await secondPool.query(
      `
      SELECT id, status, payload
      FROM sterile.outbox_events
      WHERE id = $1
    `,
      [before[0].id],
    );

    assert.equal(result.rows.length, 1);

    assert.equal(result.rows[0].status, 'pending');

    assert.deepEqual(result.rows[0].payload, before[0].payload);
  } finally {
    await secondPool.end();
  }
});
