import test, { after } from 'node:test';
import assert from 'node:assert/strict';

import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

import { createDatabasePool } from '../../dist/database/pool.js';

import { PostgresSessionRepository } from '../../dist/repositories/postgres-session-repository.js';

import { OutboxRepository, MAX_ATTEMPTS } from '../../dist/outbox/outbox-repository.js';

import { MockNotificationWorker } from '../../dist/outbox/mock-worker.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.RUN_DATABASE_TESTS !== 'true') {
  throw new Error('Database tests require explicit opt-in');
}

const pool = createDatabasePool();

const sessions = new PostgresSessionRepository(pool);

const outbox = new OutboxRepository(pool);

const surgeon = {
  id: 'worker-test-surgeon',
  role: 'surgeon',
};

const nurse = {
  id: 'worker-test-nurse',
  role: 'nurse',
};

const admin = {
  id: 'worker-test-admin',
  role: 'admin',
};

after(async () => {
  await pool.end();
});

async function execute(id, type, expectedVersion, actor = surgeon) {
  return sessions.execute(id, { type, expectedVersion }, actor, randomUUID());
}

async function createPending() {
  const id = randomUUID();

  await execute(id, 'capture', 0);
  await execute(id, 'correct', 1);
  await execute(id, 'verify', 2);
  await execute(id, 'dispatch', 3);

  return id;
}

async function record(id) {
  const result = await pool.query(
    `
    SELECT *
    FROM sterile.outbox_events
    WHERE payload ->> 'sessionId' = $1
    ORDER BY created_at DESC
    LIMIT 1
  `,
    [id],
  );

  return result.rows[0];
}

async function expireLease(jobId) {
  await pool.query(
    `
    UPDATE sterile.outbox_events
    SET locked_until =
      clock_timestamp() - interval '1 second'
    WHERE id = $1
      AND status = 'processing'
      AND transport = 'mock'
  `,
    [jobId],
  );
}

async function makeAvailable(jobId) {
  await pool.query(
    `
    UPDATE sterile.outbox_events
    SET available_at =
      clock_timestamp() - interval '1 second'
    WHERE id = $1
      AND status = 'pending'
      AND transport = 'mock'
  `,
    [jobId],
  );
}

test('unknown session returns no notification job', async () => {
  const job = await outbox.claim(randomUUID(), 'worker-a');

  assert.equal(job, null);
});

test('claim establishes a unique active lease', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'worker-a');

  assert.ok(job);
  assert.equal(job.attempts, 1);
  assert.equal(job.sessionId, id);
  assert.ok(job.leaseToken);

  const stored = await record(id);

  assert.equal(stored.status, 'processing');
  assert.equal(stored.lease_token, job.leaseToken);
  assert.equal(stored.lease_owner, 'worker-a');
  assert.ok(stored.locked_until);
});

test('concurrent workers cannot claim the same job', async () => {
  const id = await createPending();

  const claims = await Promise.all([
    outbox.claim(id, 'worker-a'),
    outbox.claim(id, 'worker-b'),
    outbox.claim(id, 'worker-c'),
  ]);

  assert.equal(claims.filter(Boolean).length, 1);
});

test('worker processes only its selected session', async () => {
  const first = await createPending();
  const second = await createPending();

  const worker = new MockNotificationWorker(outbox, first);

  assert.equal(await worker.runOnce(), 'mock_delivered');

  assert.equal((await record(first)).status, 'delivered');

  assert.equal((await record(second)).status, 'pending');
});

test('mock completion stores a synthetic receipt', async () => {
  const id = await createPending();

  const worker = new MockNotificationWorker(outbox, id);

  assert.equal(await worker.runOnce(), 'mock_delivered');

  const stored = await record(id);

  assert.equal(stored.status, 'delivered');
  assert.equal(stored.transport, 'mock');

  assert.equal(stored.provider_receipt, `mock:${stored.id}`);

  assert.ok(stored.delivered_at);
  assert.equal(stored.lease_token, null);
  assert.equal(stored.locked_until, null);

  assert.equal(await worker.runOnce(), 'idle');
});

test('incorrect lease token cannot complete a job', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'worker-a');

  const completed = await outbox.completeMock({
    ...job,
    leaseToken: randomUUID(),
  });

  assert.equal(completed, false);

  assert.equal((await record(id)).status, 'processing');
});

test('incorrect lease owner cannot complete a job', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'worker-a');

  assert.equal(
    await outbox.completeMock({
      ...job,
      leaseOwner: 'worker-b',
    }),
    false,
  );
});

test('temporary failure schedules bounded retry', async () => {
  const id = await createPending();

  const worker = new MockNotificationWorker(outbox, id);

  assert.equal(await worker.runOnce('temporary_failure'), 'failure_recorded');

  const stored = await record(id);

  assert.equal(stored.status, 'pending');
  assert.equal(stored.attempts, 1);
  assert.equal(stored.lease_token, null);

  assert.equal(stored.last_error_code, 'MOCK_TEMPORARY_FAILURE');

  assert.ok(stored.available_at > stored.created_at);

  await makeAvailable(stored.id);

  assert.equal(await worker.runOnce(), 'mock_delivered');

  assert.equal((await record(id)).attempts, 2);
});

test('permanent failure cannot be reclaimed', async () => {
  const id = await createPending();

  const worker = new MockNotificationWorker(outbox, id);

  await worker.runOnce('permanent_failure');

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'MOCK_PERMANENT_FAILURE');

  assert.equal(await worker.runOnce(), 'idle');
});

test('retry exhaustion produces terminal failure', async () => {
  const id = await createPending();

  const worker = new MockNotificationWorker(outbox, id);

  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const outcome = await worker.runOnce('temporary_failure');

    assert.equal(outcome, 'failure_recorded');

    const stored = await record(id);

    if (i + 1 < MAX_ATTEMPTS) {
      await makeAvailable(stored.id);
    }
  }

  const stored = await record(id);

  assert.equal(stored.status, 'failed');
  assert.equal(stored.attempts, MAX_ATTEMPTS);

  assert.equal(stored.last_error_code, 'ATTEMPTS_EXHAUSTED');

  assert.equal(await worker.runOnce(), 'idle');
});

test('expired lease is recovered with new fencing token', async () => {
  const id = await createPending();

  const first = await outbox.claim(id, 'worker-a');

  await expireLease(first.id);

  assert.equal(await outbox.recoverExpired(id), 1);

  const second = await outbox.claim(id, 'worker-b');

  assert.ok(second);

  assert.notEqual(first.leaseToken, second.leaseToken);

  assert.equal(second.attempts, 2);

  assert.equal(await outbox.completeMock(first), false);

  assert.equal(await outbox.completeMock(second), true);
});

test('expired worker cannot complete before recovery', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'worker-a');

  await expireLease(job.id);

  assert.equal(await outbox.completeMock(job), false);
});

test('closed request prevents completion of claimed notification', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'worker-a');

  await execute(id, 'acknowledge', 4, nurse);

  assert.equal(await outbox.completeMock(job), false);

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'REQUEST_CLOSED');

  assert.equal(stored.provider_receipt, null);
});

test('reset immediately invalidates claimed notification', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'worker-a');

  await execute(id, 'reset', 4, admin);

  await expireLease(job.id);

  assert.equal(await outbox.recoverExpired(id), 0);

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'REQUEST_CLOSED');

  assert.equal(await outbox.claim(id, 'worker-b'), null);
});

test('mock delivery does not acknowledge staff request', async () => {
  const id = await createPending();

  const worker = new MockNotificationWorker(outbox, id);

  assert.equal(await worker.runOnce(), 'mock_delivered');

  const state = await sessions.get(id);

  assert.equal(state.revision, 4);
  assert.equal(state.requests, 1);
  assert.equal(state.acknowledged, 0);

  assert.equal(state.draft.status, 'review_required');
});

test('acknowledgement immediately invalidates active lease', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'cancellation-worker');

  assert.ok(job);

  await execute(id, 'acknowledge', 4, nurse);

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'REQUEST_CLOSED');

  assert.equal(stored.lease_token, null);
  assert.equal(stored.lease_owner, null);
  assert.equal(stored.locked_until, null);
  assert.equal(stored.provider_receipt, null);

  assert.equal(await outbox.completeMock(job), false);

  assert.equal(await outbox.fail(job, 'MOCK_TEMPORARY_FAILURE'), false);
});

test('concurrent claim and reset leave no outstanding job', async () => {
  const id = await createPending();

  const [job] = await Promise.all([
    outbox.claim(id, 'concurrent-worker'),
    execute(id, 'reset', 4, admin),
  ]);

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'REQUEST_CLOSED');

  assert.equal(stored.lease_token, null);

  if (job) {
    assert.equal(await outbox.completeMock(job), false);
  }

  assert.equal(await outbox.claim(id, 'another-worker'), null);
});

test('concurrent retry and acknowledgement cannot reopen job', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'retry-worker');

  assert.ok(job);

  await Promise.all([
    outbox.fail(job, 'MOCK_TEMPORARY_FAILURE'),
    execute(id, 'acknowledge', 4, nurse),
  ]);

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'REQUEST_CLOSED');

  assert.equal(stored.lease_token, null);
  assert.equal(stored.provider_receipt, null);

  assert.equal(await outbox.claim(id, 'another-worker'), null);
});

test('completed mock receipt survives later acknowledgement', async () => {
  const id = await createPending();

  const worker = new MockNotificationWorker(outbox, id);

  assert.equal(await worker.runOnce(), 'mock_delivered');

  const before = await record(id);

  await execute(id, 'acknowledge', 4, nurse);

  const after = await record(id);

  assert.deepEqual(after, before);

  const state = await sessions.get(id);

  assert.equal(state.acknowledged, 1);

  assert.equal(state.draft.status, 'review_required');
});

test('concurrent expired lease recovery and reset remain terminal', async () => {
  const id = await createPending();

  const job = await outbox.claim(id, 'expired-worker');

  assert.ok(job);

  await expireLease(job.id);

  await Promise.all([outbox.recoverExpired(id), execute(id, 'reset', 4, admin)]);

  const stored = await record(id);

  assert.equal(stored.status, 'failed');

  assert.equal(stored.last_error_code, 'REQUEST_CLOSED');

  assert.equal(stored.lease_token, null);
  assert.equal(stored.locked_until, null);

  assert.equal(await outbox.claim(id, 'another-worker'), null);
});
