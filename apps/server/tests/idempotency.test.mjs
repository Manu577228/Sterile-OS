import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { initial, apply } from '@sterile/core';

import {
  MemoryIdempotencyStore,
  parseIdempotencyKey,
} from '../dist/idempotency/idempotency-store.js';

import { MemorySessionRepository } from '../dist/repositories/memory-session-repository.js';

import { executeIdempotentCommand } from '../dist/services/idempotent-command-service.js';

const surgeon = {
  id: 'test-surgeon',
  role: 'surgeon',
};

const capture = {
  type: 'capture',
  expectedVersion: 0,
};

function setup(capacity = 100) {
  const repository = new MemorySessionRepository();

  const store = new MemoryIdempotencyStore(capacity);

  const sessionId = randomUUID();

  function execute(command, key, actor = surgeon, id = sessionId) {
    return executeIdempotentCommand(repository, store, id, command, actor, key);
  }

  return {
    repository,
    store,
    sessionId,
    execute,
  };
}

test('valid UUID key is accepted', () => {
  const key = randomUUID();

  assert.equal(parseIdempotencyKey(key), key);
});

test('UUID key is normalized', () => {
  const key = randomUUID();

  assert.equal(parseIdempotencyKey(key.toUpperCase()), key);
});

for (const value of ['', null, undefined, 123, [], {}, 'invalid-key', 'x'.repeat(10000)]) {
  test(`invalid idempotency key rejected: ${typeof value}/${String(value).slice(0, 20)}`, () => {
    assert.throws(() => parseIdempotencyKey(value), { code: 'INVALID_IDEMPOTENCY_KEY' });
  });
}

test('first command commits exactly once', () => {
  const context = setup();

  const result = context.execute(capture, randomUUID());

  assert.equal(result.replayed, false);
  assert.equal(result.state.revision, 1);
  assert.equal(context.store.count(), 1);
});

test('same key and payload replay original result', () => {
  const context = setup();
  const key = randomUUID();

  const first = context.execute(capture, key);
  const second = context.execute(capture, key);

  assert.equal(first.replayed, false);
  assert.equal(second.replayed, true);

  assert.deepEqual(first.state, second.state);

  assert.equal(context.repository.get(context.sessionId).revision, 1);
});

test('same key with different command is rejected', () => {
  const context = setup();
  const key = randomUUID();

  context.execute(capture, key);

  assert.throws(
    () =>
      context.execute(
        {
          type: 'verify',
          expectedVersion: 1,
        },
        key,
      ),
    { code: 'IDEMPOTENCY_CONFLICT' },
  );
});

test('same key with different revision is rejected', () => {
  const context = setup();
  const key = randomUUID();

  context.execute(capture, key);

  assert.throws(
    () =>
      context.execute(
        {
          ...capture,
          expectedVersion: 1,
        },
        key,
      ),
    { code: 'IDEMPOTENCY_CONFLICT' },
  );
});

test('same key is independent across sessions', () => {
  const context = setup();
  const key = randomUUID();

  const first = context.execute(capture, key);

  const second = context.execute(capture, key, surgeon, randomUUID());

  assert.equal(first.replayed, false);
  assert.equal(second.replayed, false);
  assert.equal(context.store.count(), 2);
});

test('same key is independent across actor identities', () => {
  const store = new MemoryIdempotencyStore();
  const key = randomUUID();
  let executions = 0;

  function operation() {
    executions++;

    return apply(initial(), capture);
  }

  store.execute('session-a', 'actor-a', key, capture, operation);

  store.execute('session-a', 'actor-b', key, capture, operation);

  assert.equal(executions, 2);
});

test('replay returns original state after session advances', () => {
  const context = setup();
  const key = randomUUID();

  const original = context.execute(capture, key);

  context.execute(
    {
      type: 'verify',
      expectedVersion: 1,
    },
    randomUUID(),
  );

  const replay = context.execute(capture, key);

  assert.equal(replay.replayed, true);
  assert.deepEqual(replay.state, original.state);
  assert.equal(replay.state.revision, 1);

  assert.equal(context.repository.get(context.sessionId).revision, 2);
});

test('failed commands do not create successful entries', () => {
  const context = setup();

  assert.throws(() =>
    context.execute(
      {
        type: 'confirm',
        expectedVersion: 0,
      },
      randomUUID(),
    ),
  );

  assert.equal(context.store.count(), 0);
  assert.equal(context.repository.count(), 0);
});

test('unauthorized agent cannot retrieve successful replay', () => {
  const context = setup();
  const key = randomUUID();

  context.execute(capture, key);

  assert.throws(
    () =>
      context.execute(capture, key, {
        id: surgeon.id,
        role: 'agent',
      }),
    { code: 'FORBIDDEN' },
  );
});

test('replayed response cannot mutate cached state', () => {
  const context = setup();
  const key = randomUUID();

  const first = context.execute(capture, key);

  first.state.draft.lot = 'TAMPERED';

  const replay = context.execute(capture, key);

  assert.equal(replay.state.draft.lot, '8842-A');

  assert.equal(context.repository.get(context.sessionId).draft.lot, '8842-A');
});

test('capacity limit rejects new operations', () => {
  const context = setup(1);

  context.execute(capture, randomUUID());

  assert.throws(
    () =>
      context.execute(
        {
          type: 'verify',
          expectedVersion: 1,
        },
        randomUUID(),
      ),
    { code: 'IDEMPOTENCY_CAPACITY_REACHED' },
  );

  assert.equal(context.repository.get(context.sessionId).revision, 1);
});

test('existing keys remain replayable at capacity', () => {
  const context = setup(1);
  const key = randomUUID();

  context.execute(capture, key);

  const replay = context.execute(capture, key);

  assert.equal(replay.replayed, true);
});

test('unkeyed command preserves backward compatibility', () => {
  const context = setup();

  const result = context.execute(capture, undefined);

  assert.equal(result.replayed, false);
  assert.equal(result.state.revision, 1);
  assert.equal(context.store.count(), 0);
});

test('invalid key does not mutate session', () => {
  const context = setup();

  assert.throws(() => context.execute(capture, 'invalid'), { code: 'INVALID_IDEMPOTENCY_KEY' });

  assert.equal(context.repository.count(), 0);
});

test('replay after reset cannot restore old state', () => {
  const context = setup();
  const key = randomUUID();

  context.execute(capture, key);

  context.execute(
    {
      type: 'reset',
      expectedVersion: 1,
    },
    randomUUID(),
    {
      id: 'test-admin',
      role: 'admin',
    },
  );

  const replay = context.execute(capture, key);

  assert.equal(replay.replayed, true);
  assert.equal(replay.state.revision, 1);

  const current = context.repository.get(context.sessionId);

  assert.equal(current.revision, 2);
  assert.equal(current.draft, null);
});

test('different key cannot bypass stale revision', () => {
  const context = setup();

  context.execute(capture, randomUUID());

  assert.throws(() => context.execute(capture, randomUUID()), { code: 'STALE_REVISION' });
});
