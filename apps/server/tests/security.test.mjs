import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { initial, apply } from '@sterile/core';

import { parseSessionId } from '../dist/security/session-id.js';

import { simulationEnabled, resolveSimulationActor } from '../dist/security/simulation-identity.js';

import { executeCommand } from '../dist/services/command-service.js';

import { executeSimulationCommand } from '../dist/services/simulation-service.js';

const surgeon = {
  id: 'test-surgeon',
  role: 'surgeon',
};

const agent = {
  id: 'test-agent',
  role: 'agent',
};

function command(state, type) {
  return {
    type,
    expectedVersion: state.revision,
  };
}

function sequence(...types) {
  return types.reduce((state, type) => apply(state, command(state, type)), initial());
}

function withEnvironment(values, callback) {
  const previous = {};

  for (const key of Object.keys(values)) {
    previous[key] = process.env[key];

    if (values[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = values[key];
    }
  }

  try {
    return callback();
  } finally {
    for (const key of Object.keys(previous)) {
      if (previous[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous[key];
      }
    }
  }
}

// Session identifiers.

test('valid UUID session is accepted', () => {
  const id = randomUUID();

  assert.equal(parseSessionId(id), id);
});

test('uppercase UUID is normalized', () => {
  const id = randomUUID();

  assert.equal(parseSessionId(id.toUpperCase()), id);
});

for (const value of [
  '',
  null,
  undefined,
  123,
  [],
  {},
  '../admin',
  '__proto__',
  'constructor',
  'not-a-uuid',
  'x'.repeat(10000),
]) {
  test(`invalid session rejected: ${typeof value}/${String(value).slice(0, 20)}`, () => {
    assert.throws(() => parseSessionId(value), { code: 'INVALID_SESSION' });
  });
}

// Simulation identity restrictions.

test('simulation disabled by default', () => {
  withEnvironment(
    {
      NODE_ENV: 'development',
      ENABLE_LOCAL_SIMULATION: undefined,
    },
    () => {
      assert.equal(simulationEnabled(), false);
    },
  );
});

test('simulation requires explicit opt-in', () => {
  withEnvironment(
    {
      NODE_ENV: 'development',
      ENABLE_LOCAL_SIMULATION: 'true',
    },
    () => {
      assert.equal(simulationEnabled(), true);
    },
  );
});

test('simulation disabled in production', () => {
  withEnvironment(
    {
      NODE_ENV: 'production',
      ENABLE_LOCAL_SIMULATION: 'true',
    },
    () => {
      assert.equal(simulationEnabled(), false);

      assert.throws(() => resolveSimulationActor('capture'), { code: 'SIMULATION_DISABLED' });
    },
  );
});

test('simulation actor cannot execute when disabled', () => {
  withEnvironment(
    {
      NODE_ENV: 'development',
      ENABLE_LOCAL_SIMULATION: 'false',
    },
    () => {
      assert.throws(() => executeSimulationCommand(initial(), command(initial(), 'capture')), {
        code: 'SIMULATION_DISABLED',
      });
    },
  );
});

test('simulation assigns expected synthetic roles', () => {
  withEnvironment(
    {
      NODE_ENV: 'development',
      ENABLE_LOCAL_SIMULATION: 'true',
    },
    () => {
      assert.equal(resolveSimulationActor('capture').role, 'surgeon');

      assert.equal(resolveSimulationActor('acknowledge').role, 'nurse');

      assert.equal(resolveSimulationActor('reset').role, 'admin');
    },
  );
});

// Authorized command execution.

test('authorized surgeon can capture', () => {
  const state = initial();

  const next = executeCommand(state, command(state, 'capture'), surgeon);

  assert.equal(next.revision, 1);
  assert.equal(next.draft.size, 4);
});

test('agent cannot independently confirm', () => {
  const state = sequence('capture', 'verify');

  assert.throws(() => executeCommand(state, command(state, 'confirm'), agent), {
    code: 'FORBIDDEN',
    status: 403,
  });
});

test('stale command produces structured conflict', () => {
  const state = sequence('capture');

  assert.throws(
    () =>
      executeCommand(
        state,
        {
          type: 'verify',
          expectedVersion: 0,
        },
        surgeon,
      ),
    { code: 'STALE_REVISION', status: 409 },
  );
});

test('invalid command produces structured bad request', () => {
  assert.throws(
    () =>
      executeCommand(
        initial(),
        {
          type: 'override_safety',
          expectedVersion: 0,
        },
        surgeon,
      ),
    { code: 'INVALID_COMMAND', status: 400 },
  );
});

test('privilege injection rejected', () => {
  assert.throws(
    () =>
      executeCommand(
        initial(),
        {
          type: 'capture',
          expectedVersion: 0,
          role: 'surgeon',
        },
        agent,
      ),
    { code: 'INVALID_COMMAND' },
  );
});

test('rejected command preserves existing state', () => {
  const state = sequence('capture', 'verify');
  const before = structuredClone(state);

  assert.throws(() => executeCommand(state, command(state, 'confirm'), agent));

  assert.deepEqual(state, before);
});

test('simulation cannot override material conflict', () => {
  withEnvironment(
    {
      NODE_ENV: 'development',
      ENABLE_LOCAL_SIMULATION: 'true',
    },
    () => {
      const state = sequence('capture', 'correct', 'verify');

      assert.throws(() => executeSimulationCommand(state, command(state, 'confirm')));

      assert.equal(state.draft.status, 'review_required');
    },
  );
});

test('simulation happy path uses authorized gateway', () => {
  withEnvironment(
    {
      NODE_ENV: 'development',
      ENABLE_LOCAL_SIMULATION: 'true',
    },
    () => {
      let state = initial();

      for (const type of ['capture', 'verify', 'confirm']) {
        state = executeSimulationCommand(state, command(state, type));
      }

      assert.equal(state.draft.status, 'documented');
    },
  );
});
