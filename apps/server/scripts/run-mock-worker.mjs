import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

import { createDatabasePool } from '../dist/database/pool.js';

import { OutboxRepository } from '../dist/outbox/outbox-repository.js';

import { MockNotificationWorker } from '../dist/outbox/mock-worker.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../.env', import.meta.url)),
  quiet: true,
});

const sessionId = process.argv[2];

const outcome = process.argv[3] ?? 'success';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

if (!sessionId || !uuidPattern.test(sessionId)) {
  console.error('A valid session UUID is required.');
  process.exit(1);
}

if (!['success', 'temporary_failure', 'permanent_failure'].includes(outcome)) {
  console.error('Invalid mock outcome.');
  process.exit(1);
}

if (process.env.ENABLE_MOCK_WORKER !== 'true') {
  console.error('Explicit ENABLE_MOCK_WORKER=true required.');

  process.exit(1);
}

const pool = createDatabasePool();

try {
  const repository = new OutboxRepository(pool);

  const worker = new MockNotificationWorker(repository, sessionId);

  const result = await worker.runOnce(outcome);

  console.log('\nSTERILE OS / MOCK NOTIFICATION WORKER\n');

  console.table({
    sessionId,
    transport: 'mock',
    outcome,
    result,
    externalMessagesSent: 0,
  });
} catch (error) {
  console.error({
    name: error.name,
    code: error.code ?? 'MOCK_WORKER_ERROR',
  });

  process.exitCode = 1;
} finally {
  await pool.end();
}
