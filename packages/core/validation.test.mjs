import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parseCommand,
  CommandValidationError,
  COMMAND_TYPES,
  initial,
  apply,
} from './dist/index.js';

// All supported commands.

for (const type of COMMAND_TYPES) {
  test(`parser accepts supported command: ${type}`, () => {
    assert.deepEqual(
      parseCommand({
        type,
        expectedVersion: 0,
      }),
      {
        type,
        expectedVersion: 0,
      },
    );
  });
}

// Malformed input.

const malformedInputs = [
  ['null', null],
  ['undefined', undefined],
  ['array', []],
  ['string', 'capture'],
  ['number', 123],
  ['boolean', true],
  ['empty object', {}],
  ['date object', new Date()],
];

for (const [name, input] of malformedInputs) {
  test(`parser rejects malformed input: ${name}`, () => {
    assert.throws(() => parseCommand(input), CommandValidationError);
  });
}

// Invalid command types.

const invalidTypes = [
  ['unknown command', 'override_safety'],
  ['empty command', ''],
  ['uppercase command', 'CAPTURE'],
  ['numeric command', 123],
  ['null command', null],
  ['padded command', ' capture '],
  ['prototype property', '__proto__'],
  ['constructor property', 'constructor'],
];

for (const [name, type] of invalidTypes) {
  test(`parser rejects command type: ${name}`, () => {
    assert.throws(
      () =>
        parseCommand({
          type,
          expectedVersion: 0,
        }),
      CommandValidationError,
    );
  });
}

// Invalid revision values.

const invalidVersions = [
  ['negative', -1],
  ['fractional', 1.5],
  ['numeric string', '0'],
  ['null', null],
  ['undefined', undefined],
  ['NaN', NaN],
  ['Infinity', Infinity],
  ['negative Infinity', -Infinity],
  ['unsafe integer', Number.MAX_SAFE_INTEGER + 1],
  ['boolean', true],
  ['array', [0]],
];

for (const [name, expectedVersion] of invalidVersions) {
  test(`parser rejects revision: ${name}`, () => {
    assert.throws(
      () =>
        parseCommand({
          type: 'capture',
          expectedVersion,
        }),
      CommandValidationError,
    );
  });
}

// Unexpected fields.

for (const key of [
  'role',
  'actorId',
  'authorized',
  'overrideSafety',
  'force',
  'status',
  'revision',
  'draft',
]) {
  test(`parser rejects unexpected property: ${key}`, () => {
    assert.throws(
      () =>
        parseCommand({
          type: 'confirm',
          expectedVersion: 0,
          [key]: true,
        }),
      CommandValidationError,
    );
  });
}

// Required fields.

test('parser rejects missing command type', () => {
  assert.throws(
    () =>
      parseCommand({
        expectedVersion: 0,
      }),
    CommandValidationError,
  );
});

test('parser rejects missing expected revision', () => {
  assert.throws(
    () =>
      parseCommand({
        type: 'capture',
      }),
    CommandValidationError,
  );
});

// Object integrity.

test('parser returns an independent command object', () => {
  const input = {
    type: 'capture',
    expectedVersion: 0,
  };

  const parsed = parseCommand(input);

  assert.notEqual(parsed, input);
  assert.deepEqual(parsed, input);
});

test('parser does not mutate original input', () => {
  const input = Object.freeze({
    type: 'capture',
    expectedVersion: 0,
  });

  assert.deepEqual(parseCommand(input), input);
});

test('parser rejects inherited command properties', () => {
  const input = Object.create({
    type: 'capture',
    expectedVersion: 0,
  });

  assert.throws(() => parseCommand(input), CommandValidationError);
});

test('parser rejects accessor properties', () => {
  let accessed = false;

  const input = {
    get type() {
      accessed = true;
      return 'capture';
    },
    expectedVersion: 0,
  };

  assert.throws(() => parseCommand(input), CommandValidationError);

  assert.equal(accessed, false);
});

test('parser rejects JSON prototype pollution property', () => {
  const input = JSON.parse('{"type":"capture","expectedVersion":0,"__proto__":{"admin":true}}');

  assert.throws(() => parseCommand(input), CommandValidationError);

  assert.equal({}.admin, undefined);
});

// Engine integration.

test('apply rejects malformed input before transition', () => {
  const state = initial();
  const before = structuredClone(state);

  assert.throws(() => apply(state, null), CommandValidationError);

  assert.deepEqual(state, before);
});

test('apply rejects privilege injection', () => {
  const state = initial();

  assert.throws(
    () =>
      apply(state, {
        type: 'confirm',
        expectedVersion: 0,
        authorized: true,
      }),
    CommandValidationError,
  );
});

test('apply accepts a correctly validated capture', () => {
  const state = initial();

  const next = apply(state, {
    type: 'capture',
    expectedVersion: state.revision,
  });

  assert.equal(next.revision, state.revision + 1);
  assert.equal(next.draft.size, 4);
});

test('valid schema does not bypass stale revision check', () => {
  const state = apply(initial(), {
    type: 'capture',
    expectedVersion: 0,
  });

  const command = parseCommand({
    type: 'verify',
    expectedVersion: 0,
  });

  assert.throws(() => apply(state, command));
});

test('valid schema does not bypass transaction invariants', () => {
  const state = initial();

  const command = parseCommand({
    type: 'confirm',
    expectedVersion: state.revision,
  });

  assert.throws(() => apply(state, command));
});
