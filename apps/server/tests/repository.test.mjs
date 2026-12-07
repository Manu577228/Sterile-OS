import test from 'node:test';
import assert from 'node:assert/strict';

import { initial, apply } from '@sterile/core';

import { MemorySessionRepository } from '../dist/repositories/memory-session-repository.js';

function capture() {
  return apply(initial(), {
    type: 'capture',
    expectedVersion: 0,
  });
}

test('new repository is empty', () => {
  const repo = new MemorySessionRepository();

  assert.equal(repo.count(), 0);
  assert.equal(repo.get('session-a'), undefined);
});

test('repository stores committed session', () => {
  const repo = new MemorySessionRepository();
  const state = capture();

  repo.commit('session-a', 0, state);

  assert.deepEqual(repo.get('session-a'), state);
});

test('repository rejects stale commit', () => {
  const repo = new MemorySessionRepository();

  repo.commit('session-a', 0, capture());

  assert.throws(() => repo.commit('session-a', 0, capture()), { code: 'REVISION_CONFLICT' });
});

test('repository rejects non-sequential revision', () => {
  const repo = new MemorySessionRepository();

  assert.throws(
    () =>
      repo.commit('session-a', 0, {
        ...initial(),
        revision: 10,
      }),
    { code: 'INVALID_REVISION' },
  );
});

test('repository preserves state after rejected commit', () => {
  const repo = new MemorySessionRepository();

  repo.commit('session-a', 0, capture());

  const before = repo.get('session-a');

  assert.throws(() => repo.commit('session-a', 0, capture()));

  assert.deepEqual(repo.get('session-a'), before);
});

test('repository isolates committed input objects', () => {
  const repo = new MemorySessionRepository();
  const state = capture();

  repo.commit('session-a', 0, state);

  state.draft.lot = 'TAMPERED';

  assert.equal(repo.get('session-a').draft.lot, '8842-A');
});

test('repository isolates returned objects', () => {
  const repo = new MemorySessionRepository();

  repo.commit('session-a', 0, capture());

  const result = repo.get('session-a');

  result.draft.lot = 'TAMPERED';

  assert.equal(repo.get('session-a').draft.lot, '8842-A');
});

test('repository isolates sessions', () => {
  const repo = new MemorySessionRepository();

  repo.commit('session-a', 0, capture());

  assert.equal(repo.get('session-b'), undefined);
});

test('repository enforces session capacity', () => {
  const repo = new MemorySessionRepository(1);

  repo.commit('session-a', 0, capture());

  assert.throws(() => repo.commit('session-b', 0, capture()), { code: 'CAPACITY_REACHED' });
});

test('existing sessions remain writable at capacity', () => {
  const repo = new MemorySessionRepository(1);

  repo.commit('session-a', 0, capture());

  const current = repo.get('session-a');

  const next = apply(current, {
    type: 'verify',
    expectedVersion: current.revision,
  });

  repo.commit('session-a', current.revision, next);

  assert.equal(repo.get('session-a').revision, 2);
});

test('invalid repository capacity rejected', () => {
  for (const value of [0, -1, 1.5, Infinity, NaN]) {
    assert.throws(() => new MemorySessionRepository(value));
  }
});
