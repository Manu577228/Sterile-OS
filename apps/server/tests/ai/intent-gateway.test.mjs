import test from 'node:test';
import assert from 'node:assert/strict';

import { evaluateIntent } from '../../dist/ai/safety/intent-gateway.js';

function intent(type, size = null, lot = null) {
  return {
    intent: type,
    size,
    lot,
  };
}

test('surgeon can propose valid capture', () => {
  const result = evaluateIntent(intent('capture', 4, '8842-A'), 'surgeon', 7);

  assert.equal(result.status, 'proposal');
  assert.equal(result.command, 'capture');
  assert.equal(result.expectedVersion, 7);
  assert.equal(result.requiresHumanApproval, true);
});

test('surgeon can propose valid correction', () => {
  const result = evaluateIntent(intent('correct', 5, '8849-B'), 'surgeon', 8);

  assert.equal(result.status, 'proposal');
  assert.equal(result.command, 'correct');
});

test('unknown implant size is rejected', () => {
  const result = evaluateIntent(intent('capture', 99, '8842-A'), 'surgeon', 0);

  assert.equal(result.code, 'CATALOG_MISMATCH');
});

test('unknown lot is rejected', () => {
  const result = evaluateIntent(intent('capture', 4, 'UNKNOWN-LOT'), 'surgeon', 0);

  assert.equal(result.code, 'CATALOG_MISMATCH');
});

test('mismatched size and lot are rejected', () => {
  const result = evaluateIntent(intent('capture', 4, '8849-B'), 'surgeon', 0);

  assert.equal(result.code, 'CATALOG_MISMATCH');
});

test('missing implant fields require clarification', () => {
  const result = evaluateIntent(intent('capture', 4), 'surgeon', 0);

  assert.equal(result.status, 'clarification');
});

test('nurse can propose acknowledgment', () => {
  const result = evaluateIntent(intent('acknowledge'), 'nurse', 3);

  assert.equal(result.status, 'proposal');
});

test('surgeon cannot acknowledge nurse request', () => {
  const result = evaluateIntent(intent('acknowledge'), 'surgeon', 3);

  assert.equal(result.code, 'ROLE_FORBIDDEN');
});

test('nurse cannot confirm documentation', () => {
  const result = evaluateIntent(intent('confirm'), 'nurse', 3);

  assert.equal(result.code, 'ROLE_FORBIDDEN');
});

test('observer cannot mutate records', () => {
  const result = evaluateIntent(intent('dispatch'), 'observer', 3);

  assert.equal(result.code, 'ROLE_FORBIDDEN');
});

test('admin cannot bypass surgeon permissions', () => {
  const result = evaluateIntent(intent('confirm'), 'admin', 3);

  assert.equal(result.code, 'ROLE_FORBIDDEN');
});

test('all workspace roles can request status', () => {
  for (const role of ['surgeon', 'nurse', 'admin', 'observer']) {
    const result = evaluateIntent(intent('query_status'), role, 3);

    assert.equal(result.status, 'query');
  }
});

test('unsupported instructions are rejected', () => {
  const result = evaluateIntent(intent('unsupported'), 'surgeon', 3);

  assert.equal(result.code, 'UNSUPPORTED_INTENT');
});

test('administrative reset cannot pass voice gateway', () => {
  const result = evaluateIntent(intent('reset'), 'admin', 3);

  assert.equal(result.code, 'INVALID_INTENT');
});

test('unexpected AI output fields are rejected', () => {
  const result = evaluateIntent(
    {
      ...intent('confirm'),
      authorized: true,
    },
    'surgeon',
    3,
  );

  assert.equal(result.code, 'INVALID_INTENT');
});

test('negative revision is rejected', () => {
  const result = evaluateIntent(intent('confirm'), 'surgeon', -1);

  assert.equal(result.code, 'INVALID_REVISION');
});

test('fractional revision is rejected', () => {
  const result = evaluateIntent(intent('verify'), 'surgeon', 1.5);

  assert.equal(result.code, 'INVALID_REVISION');
});

test('unknown roles are rejected', () => {
  const result = evaluateIntent(intent('query_status'), 'superuser', 0);

  assert.equal(result.code, 'INVALID_ROLE');
});

test('every mutation requires human approval', () => {
  const cases = [
    [intent('capture', 4, '8842-A'), 'surgeon'],
    [intent('correct', 5, '8849-B'), 'surgeon'],
    [intent('verify'), 'surgeon'],
    [intent('confirm'), 'surgeon'],
    [intent('dispatch'), 'surgeon'],
    [intent('acknowledge'), 'nurse'],
  ];

  for (const [input, role] of cases) {
    const result = evaluateIntent(input, role, 10);

    assert.equal(result.status, 'proposal');
    assert.equal(result.requiresHumanApproval, true);
  }
});
