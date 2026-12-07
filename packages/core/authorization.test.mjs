import test from 'node:test';
import assert from 'node:assert/strict';

import {
  initial,
  apply,
  canExecute,
  authorize,
  executeAuthorized,
  AuthorizationError,
  CommandValidationError,
  COMMAND_TYPES,
} from './dist/index.js';

const permissions = {
  surgeon: ['capture', 'correct', 'verify', 'confirm', 'dispatch'],
  nurse: ['acknowledge'],
  agent: [],
  admin: ['reset'],
  observer: [],
};

const surgeon = Object.freeze({
  id: 'synthetic-surgeon-001',
  role: 'surgeon',
});

const nurse = Object.freeze({
  id: 'synthetic-nurse-001',
  role: 'nurse',
});

const agent = Object.freeze({
  id: 'synthetic-agent-001',
  role: 'agent',
});

const admin = Object.freeze({
  id: 'synthetic-admin-001',
  role: 'admin',
});

function command(state, type) {
  return {
    type,
    expectedVersion: state.revision,
  };
}

function sequence(...types) {
  return types.reduce((state, type) => apply(state, command(state, type)), initial());
}

function execute(state, type, actor) {
  return executeAuthorized(state, command(state, type), actor);
}

// --------------------------------------------------
// COMPLETE PERMISSION MATRIX: 35 TESTS
// --------------------------------------------------

for (const [role, allowed] of Object.entries(permissions)) {
  for (const type of COMMAND_TYPES) {
    const permitted = allowed.includes(type);

    test(`${role}: ${type} is ${permitted ? 'allowed' : 'denied'}`, () => {
      const actor = {
        id: `synthetic-${role}`,
        role,
      };

      assert.equal(canExecute(role, type), permitted);

      if (permitted) {
        assert.doesNotThrow(() => authorize(actor, type));
      } else {
        assert.throws(() => authorize(actor, type), AuthorizationError);
      }
    });
  }
}

// --------------------------------------------------
// UNKNOWN AND INVALID ROLES
// --------------------------------------------------

for (const role of [
  'superadmin',
  'doctor',
  'root',
  'SURGEON',
  '',
  null,
  undefined,
  '__proto__',
  'constructor',
]) {
  test(`unknown role denied: ${String(role)}`, () => {
    for (const type of COMMAND_TYPES) {
      assert.equal(canExecute(role, type), false);
    }
  });
}

// --------------------------------------------------
// INVALID ACTOR IDENTITIES
// --------------------------------------------------

const invalidActors = [
  ['missing actor', undefined],
  ['null actor', null],
  ['empty actor', {}],
  ['empty identity', { id: '', role: 'surgeon' }],
  ['blank identity', { id: '   ', role: 'surgeon' }],
  ['numeric identity', { id: 123, role: 'surgeon' }],
  ['oversized identity', { id: 'x'.repeat(129), role: 'surgeon' }],
];

for (const [name, actor] of invalidActors) {
  test(`reject invalid actor: ${name}`, () => {
    assert.throws(() => authorize(actor, 'capture'), AuthorizationError);
  });
}

// --------------------------------------------------
// UNKNOWN CAPABILITIES
// --------------------------------------------------

for (const role of Object.keys(permissions)) {
  test(`${role} cannot override safety`, () => {
    assert.equal(canExecute(role, 'override_safety'), false);
  });
}

// --------------------------------------------------
// AUTHORIZED TRANSACTION INTEGRATION
// --------------------------------------------------

test('surgeon can capture an implant', () => {
  const state = execute(initial(), 'capture', surgeon);

  assert.equal(state.draft.size, 4);
  assert.equal(state.revision, 1);
});

test('surgeon can correct an implant', () => {
  const state = execute(sequence('capture'), 'correct', surgeon);

  assert.equal(state.draft.size, 5);
  assert.equal(state.draft.lot, '8849-B');
});

test('surgeon can verify a valid draft', () => {
  const state = execute(sequence('capture'), 'verify', surgeon);

  assert.equal(state.draft.status, 'pending_confirmation');
});

test('surgeon can confirm a verified draft', () => {
  const state = execute(sequence('capture', 'verify'), 'confirm', surgeon);

  assert.equal(state.draft.status, 'documented');
});

test('agent cannot confirm a verified draft', () => {
  const state = sequence('capture', 'verify');
  const before = structuredClone(state);

  assert.throws(() => execute(state, 'confirm', agent), AuthorizationError);

  assert.deepEqual(state, before);
});

test('admin cannot confirm a verified draft', () => {
  assert.throws(() => execute(sequence('capture', 'verify'), 'confirm', admin), AuthorizationError);
});

test('nurse cannot confirm a verified draft', () => {
  assert.throws(() => execute(sequence('capture', 'verify'), 'confirm', nurse), AuthorizationError);
});

test('surgeon cannot bypass material conflict', () => {
  const state = sequence('capture', 'correct', 'verify');

  assert.throws(() => execute(state, 'confirm', surgeon));

  assert.equal(state.draft.status, 'review_required');
});

test('surgeon can dispatch review request', () => {
  const state = execute(sequence('capture', 'correct', 'verify'), 'dispatch', surgeon);

  assert.equal(state.requests, 1);
});

test('nurse can acknowledge pending request', () => {
  const state = execute(sequence('capture', 'correct', 'verify', 'dispatch'), 'acknowledge', nurse);

  assert.equal(state.acknowledged, 1);
  assert.equal(state.draft.status, 'review_required');
});

test('surgeon cannot acknowledge nurse request', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch');

  assert.throws(() => execute(state, 'acknowledge', surgeon), AuthorizationError);
});

test('authorized nurse cannot acknowledge absent request', () => {
  assert.throws(() => execute(initial(), 'acknowledge', nurse));
});

test('admin can reset simulation', () => {
  const state = execute(sequence('capture'), 'reset', admin);

  assert.equal(state.draft, null);
  assert.equal(state.revision, 2);
});

test('surgeon cannot reset simulation', () => {
  assert.throws(() => execute(sequence('capture'), 'reset', surgeon), AuthorizationError);
});

test('agent cannot reset simulation', () => {
  assert.throws(() => execute(initial(), 'reset', agent), AuthorizationError);
});

test('admin cannot bypass reset revision check', () => {
  const state = sequence('capture');
  const before = structuredClone(state);

  assert.throws(() =>
    executeAuthorized(
      state,
      {
        type: 'reset',
        expectedVersion: 0,
      },
      admin,
    ),
  );

  assert.deepEqual(state, before);
});

// --------------------------------------------------
// PRIVILEGE INJECTION
// --------------------------------------------------

test('command cannot supply its own role', () => {
  const state = sequence('capture', 'verify');

  assert.throws(
    () =>
      executeAuthorized(
        state,
        {
          ...command(state, 'confirm'),
          role: 'surgeon',
        },
        agent,
      ),
    CommandValidationError,
  );
});

test('command cannot inject actor identity', () => {
  const state = initial();

  assert.throws(
    () =>
      executeAuthorized(
        state,
        {
          ...command(state, 'capture'),
          actorId: surgeon.id,
        },
        agent,
      ),
    CommandValidationError,
  );
});

test('command cannot inject authorization flag', () => {
  const state = sequence('capture', 'verify');

  assert.throws(
    () =>
      executeAuthorized(
        state,
        {
          ...command(state, 'confirm'),
          authorized: true,
        },
        agent,
      ),
    CommandValidationError,
  );
});

test('malformed command rejected before execution', () => {
  assert.throws(() => executeAuthorized(initial(), null, surgeon), CommandValidationError);
});
