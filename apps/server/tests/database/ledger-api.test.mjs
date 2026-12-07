import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

import { createDatabasePool } from '../../dist/database/pool.js';

import { PostgresSessionRepository } from '../../dist/repositories/postgres-session-repository.js';

import { PostgresLedgerReader } from '../../dist/repositories/postgres-ledger-reader.js';

import { createApplication } from '../../dist/app.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.RUN_DATABASE_TESTS !== 'true') {
  throw new Error('Database tests require explicit opt-in');
}

process.env.NODE_ENV = 'test';
process.env.ENABLE_LOCAL_SIMULATION = 'true';

const surgeon = {
  id: 'ledger-api-surgeon',
  role: 'surgeon',
};

const nurse = {
  id: 'ledger-api-nurse',
  role: 'nurse',
};

async function withServer(callback, persistent = true) {
  const pool = createDatabasePool();

  const repository = new PostgresSessionRepository(pool);

  const instance = createApplication({
    persistentRepository: persistent ? repository : undefined,

    ledgerReader: persistent ? new PostgresLedgerReader(pool) : undefined,
  });

  const listening = once(instance.server, 'listening');

  instance.server.listen(0, '127.0.0.1');

  await listening;

  const base = `http://127.0.0.1:${instance.server.address().port}`;

  async function execute(id, type, expectedVersion, actor = surgeon) {
    return repository.execute(id, { type, expectedVersion }, actor, randomUUID());
  }

  async function read(id) {
    return fetch(`${base}/api/demo/${id}/ledger`);
  }

  try {
    await callback({ execute, read });
  } finally {
    await new Promise((resolve) => {
      instance.io.close(resolve);
    });

    await pool.end();
  }
}

test('unknown session returns empty ledger', async () => {
  await withServer(async ({ read }) => {
    const id = randomUUID();

    const response = await read(id);

    assert.equal(response.status, 200);

    const ledger = await response.json();

    assert.equal(ledger.sessionId, id);
    assert.equal(ledger.revision, 0);
    assert.deepEqual(ledger.runs, []);
    assert.deepEqual(ledger.implants, []);
    assert.deepEqual(ledger.staffRequests, []);
  });
});

test('invalid session identity is rejected', async () => {
  await withServer(async ({ read }) => {
    const response = await read('invalid-session');

    assert.equal(response.status, 400);
  });
});

test('ledger returns persisted implant history', async () => {
  await withServer(async ({ execute, read }) => {
    const id = randomUUID();

    await execute(id, 'capture', 0);
    await execute(id, 'correct', 1);
    await execute(id, 'verify', 2);

    const response = await read(id);

    assert.equal(response.status, 200);

    const ledger = await response.json();

    assert.equal(ledger.revision, 3);
    assert.equal(ledger.implants.length, 2);
    assert.equal(ledger.runs.length, 1);

    assert.equal(ledger.implants[0].status, 'review_required');

    assert.equal(ledger.implants[0].lot, '8849-B');

    assert.equal(ledger.implants[1].status, 'superseded');

    assert.equal(ledger.implants[1].lot, '8842-A');
  });
});

test('ledger returns acknowledged staff request', async () => {
  await withServer(async ({ execute, read }) => {
    const id = randomUUID();

    await execute(id, 'capture', 0);
    await execute(id, 'correct', 1);
    await execute(id, 'verify', 2);
    await execute(id, 'dispatch', 3);

    await execute(id, 'acknowledge', 4, nurse);

    const response = await read(id);
    const ledger = await response.json();

    assert.equal(response.status, 200);
    assert.equal(ledger.revision, 5);
    assert.equal(ledger.staffRequests.length, 1);

    const request = ledger.staffRequests[0];

    assert.equal(request.status, 'acknowledged');
    assert.equal(request.requestedRevision, 4);
    assert.equal(request.acknowledgedRevision, 5);
    assert.equal(request.acknowledgedBy, nurse.id);
    assert.ok(request.acknowledgedAt);

    assert.equal(ledger.implants[0].status, 'review_required');
  });
});

test('ledger records remain isolated by session', async () => {
  await withServer(async ({ execute, read }) => {
    const first = randomUUID();
    const second = randomUUID();

    await execute(first, 'capture', 0);

    await execute(second, 'capture', 0);
    await execute(second, 'correct', 1);

    const firstLedger = await (await read(first)).json();

    const secondLedger = await (await read(second)).json();

    assert.equal(firstLedger.implants.length, 1);
    assert.equal(secondLedger.implants.length, 2);

    assert.equal(firstLedger.revision, 1);
    assert.equal(secondLedger.revision, 2);

    const firstIds = new Set(firstLedger.implants.map((record) => record.id));

    assert.ok(secondLedger.implants.every((record) => !firstIds.has(record.id)));
  });
});

test('ledger preserves historical runs across resets', async () => {
  await withServer(async ({ execute, read }) => {
    const id = randomUUID();

    await execute(id, 'capture', 0);

    await execute(id, 'reset', 1, {
      id: 'ledger-api-admin',
      role: 'admin',
    });

    await execute(id, 'capture', 2);

    const ledger = await (await read(id)).json();

    assert.equal(ledger.revision, 3);
    assert.equal(ledger.runs.length, 2);
    assert.equal(ledger.implants.length, 2);

    assert.equal(ledger.implants[0].status, 'draft');
    assert.equal(ledger.implants[1].status, 'abandoned');
  });
});

test('ledger reads do not mutate authoritative state', async () => {
  await withServer(async ({ execute, read }) => {
    const id = randomUUID();

    await execute(id, 'capture', 0);

    const first = await (await read(id)).json();

    const second = await (await read(id)).json();

    assert.deepEqual(first, second);
    assert.equal(second.revision, 1);
  });
});

test('ledger response disables caching', async () => {
  await withServer(async ({ read }) => {
    const response = await read(randomUUID());

    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});

test('memory mode explicitly rejects persistent ledger access', async () => {
  await withServer(async ({ read }) => {
    const response = await read(randomUUID());

    assert.equal(response.status, 503);

    assert.equal((await response.json()).code, 'LEDGER_UNAVAILABLE');
  }, false);
});

test('ledger includes persisted notification jobs', async () => {
  await withServer(async ({ execute, read }) => {
    const id = randomUUID();

    await execute(id, 'capture', 0);
    await execute(id, 'correct', 1);
    await execute(id, 'verify', 2);
    await execute(id, 'dispatch', 3);

    const response = await read(id);

    assert.equal(response.status, 200);

    const ledger = await response.json();

    assert.equal(ledger.notifications.length, 1);
    assert.equal(ledger.totals.notifications, 1);

    const event = ledger.notifications[0];

    assert.equal(event.status, 'pending');
    assert.equal(event.transport, 'mock');
    assert.equal(event.attempts, 0);

    assert.equal(event.requestId, ledger.staffRequests[0].id);

    assert.equal(Object.hasOwn(event, 'leaseToken'), false);

    assert.equal(Object.hasOwn(event, 'leaseOwner'), false);
  });
});

test('notification records are isolated by session', async () => {
  await withServer(async ({ execute, read }) => {
    const first = randomUUID();
    const second = randomUUID();

    await execute(first, 'capture', 0);
    await execute(first, 'correct', 1);
    await execute(first, 'verify', 2);
    await execute(first, 'dispatch', 3);

    await execute(second, 'capture', 0);

    const firstLedger = await (await read(first)).json();

    const secondLedger = await (await read(second)).json();

    assert.equal(firstLedger.notifications.length, 1);

    assert.deepEqual(secondLedger.notifications, []);

    assert.equal(secondLedger.totals.notifications, 0);
  });
});

test('ledger displays suppressed notification after acknowledgement', async () => {
  await withServer(async ({ execute, read }) => {
    const id = randomUUID();

    await execute(id, 'capture', 0);
    await execute(id, 'correct', 1);
    await execute(id, 'verify', 2);
    await execute(id, 'dispatch', 3);

    await execute(id, 'acknowledge', 4, nurse);

    const ledger = await (await read(id)).json();

    assert.equal(ledger.notifications.length, 1);

    assert.equal(ledger.notifications[0].status, 'failed');

    assert.equal(ledger.notifications[0].lastErrorCode, 'REQUEST_CLOSED');

    assert.equal(ledger.staffRequests[0].status, 'acknowledged');

    assert.equal(ledger.implants[0].status, 'review_required');
  });
});

test('unknown session returns an empty notification ledger', async () => {
  await withServer(async ({ read }) => {
    const response = await read(randomUUID());

    assert.equal(response.status, 200);

    const ledger = await response.json();

    assert.deepEqual(ledger.notifications, []);

    assert.equal(ledger.totals.notifications, 0);
  });
});
