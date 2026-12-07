import test from 'node:test';
import assert from 'node:assert/strict';

import { initial, apply } from './dist/index.js';

function execute(state, type) {
  return apply(state, {
    type,
    expectedVersion: state.revision,
  });
}

function sequence(...commands) {
  return commands.reduce((state, command) => execute(state, command), initial());
}

function rejectWithoutMutation(state, command) {
  const before = structuredClone(state);

  assert.throws(() => execute(state, command));

  assert.deepEqual(state, before);
}

// --------------------------------------------------
// INITIAL STATE
// --------------------------------------------------

test('initial state contains no implant draft', () => {
  const state = initial();

  assert.equal(state.draft, null);
});

test('initial revision is zero', () => {
  assert.equal(initial().revision, 0);
});

test('initial request counters are zero', () => {
  const state = initial();

  assert.equal(state.requests, 0);
  assert.equal(state.acknowledged, 0);
});

test('initial state instances are independent', () => {
  const a = initial();
  const b = initial();

  a.events.push('Independent event');

  assert.notDeepEqual(a.events, b.events);
});

// --------------------------------------------------
// CAPTURE
// --------------------------------------------------

test('capture creates expected synthetic implant', () => {
  const state = sequence('capture');

  assert.equal(state.draft.size, 4);
  assert.equal(state.draft.lot, '8842-A');
  assert.equal(state.draft.status, 'draft');
});

test('capture increments revision exactly once', () => {
  const state = sequence('capture');

  assert.equal(state.revision, 1);
});

test('duplicate capture cannot overwrite a draft', () => {
  rejectWithoutMutation(sequence('capture'), 'capture');
});

test('capture does not mutate its input state', () => {
  const state = initial();
  const before = structuredClone(state);

  execute(state, 'capture');

  assert.deepEqual(state, before);
});

// --------------------------------------------------
// CORRECTION
// --------------------------------------------------

test('correction requires an existing draft', () => {
  rejectWithoutMutation(initial(), 'correct');
});

test('correction updates synthetic implant identity', () => {
  const state = sequence('capture', 'correct');

  assert.equal(state.draft.size, 5);
  assert.equal(state.draft.lot, '8849-B');
});

test('correction increments implant version', () => {
  const captured = sequence('capture');

  const corrected = execute(captured, 'correct');

  assert.equal(corrected.draft.version, captured.draft.version + 1);
});

test('correction invalidates previous verification', () => {
  const state = sequence('capture', 'verify', 'correct');

  assert.equal(state.draft.status, 'draft');
});

test('corrected draft cannot reuse earlier approval', () => {
  const state = sequence('capture', 'verify', 'correct');

  rejectWithoutMutation(state, 'confirm');
});

test('correction does not mutate previous draft', () => {
  const state = sequence('capture', 'verify');
  const before = structuredClone(state);

  execute(state, 'correct');

  assert.deepEqual(state, before);
});

// --------------------------------------------------
// VERIFICATION
// --------------------------------------------------

test('verification requires a draft', () => {
  rejectWithoutMutation(initial(), 'verify');
});

test('size four passes synthetic verification rules', () => {
  const state = sequence('capture', 'verify');

  assert.equal(state.draft.status, 'pending_confirmation');
});

test('size five triggers synthetic material conflict', () => {
  const state = sequence('capture', 'correct', 'verify');

  assert.equal(state.draft.status, 'review_required');
});

test('verification cannot be repeated on verified draft', () => {
  rejectWithoutMutation(sequence('capture', 'verify'), 'verify');
});

test('verification cannot modify documented record', () => {
  rejectWithoutMutation(sequence('capture', 'verify', 'confirm'), 'verify');
});

// --------------------------------------------------
// CONFIRMATION
// --------------------------------------------------

test('confirmation requires an existing draft', () => {
  rejectWithoutMutation(initial(), 'confirm');
});

test('confirmation requires verification', () => {
  rejectWithoutMutation(sequence('capture'), 'confirm');
});

test('confirmation blocked during material conflict', () => {
  rejectWithoutMutation(sequence('capture', 'correct', 'verify'), 'confirm');
});

test('valid confirmation documents implant', () => {
  const state = sequence('capture', 'verify', 'confirm');

  assert.equal(state.draft.status, 'documented');
});

test('duplicate confirmation is rejected', () => {
  rejectWithoutMutation(sequence('capture', 'verify', 'confirm'), 'confirm');
});

test('documented implant cannot be recaptured', () => {
  rejectWithoutMutation(sequence('capture', 'verify', 'confirm'), 'capture');
});

test('documented implant cannot be corrected', () => {
  rejectWithoutMutation(sequence('capture', 'verify', 'confirm'), 'correct');
});

// --------------------------------------------------
// STAFF COORDINATION
// --------------------------------------------------

test('dispatch requires an active review discrepancy', () => {
  rejectWithoutMutation(initial(), 'dispatch');
});

test('dispatch is blocked before verification', () => {
  rejectWithoutMutation(sequence('capture'), 'dispatch');
});

test('dispatch creates one simulated staff request', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch');

  assert.equal(state.requests, 1);
  assert.equal(state.acknowledged, 0);
});

test('acknowledgement requires pending request', () => {
  rejectWithoutMutation(initial(), 'acknowledge');
});

test('acknowledgement updates request counter', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch', 'acknowledge');

  assert.equal(state.requests, 1);
  assert.equal(state.acknowledged, 1);
});

test('staff acknowledgement does not clear conflict', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch', 'acknowledge');

  assert.equal(state.draft.status, 'review_required');

  rejectWithoutMutation(state, 'confirm');
});

test('duplicate acknowledgement is blocked', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch', 'acknowledge');

  rejectWithoutMutation(state, 'acknowledge');
});

// --------------------------------------------------
// CONCURRENCY AND REVISION CONTROL
// --------------------------------------------------

test('stale commands are rejected without mutation', () => {
  const state = sequence('capture');
  const before = structuredClone(state);

  assert.throws(() =>
    apply(state, {
      type: 'correct',
      expectedVersion: 0,
    }),
  );

  assert.deepEqual(state, before);
});

test('future revision is rejected', () => {
  const state = initial();

  assert.throws(() =>
    apply(state, {
      type: 'capture',
      expectedVersion: 999,
    }),
  );
});

test('missing revision is rejected', () => {
  assert.throws(() =>
    apply(initial(), {
      type: 'capture',
    }),
  );
});

test('string revision is rejected', () => {
  assert.throws(() =>
    apply(initial(), {
      type: 'capture',
      expectedVersion: '0',
    }),
  );
});

test('two commands using same old revision cannot both commit sequentially', () => {
  const command = {
    type: 'capture',
    expectedVersion: 0,
  };

  const first = apply(initial(), command);

  assert.throws(() => apply(first, command));
});

test('old confirmation rejected after correction', () => {
  const verified = sequence('capture', 'verify');

  const confirmation = {
    type: 'confirm',
    expectedVersion: verified.revision,
  };

  const corrected = execute(verified, 'correct');

  assert.throws(() => apply(corrected, confirmation));
});

// --------------------------------------------------
// RESET AND AUDIT
// --------------------------------------------------

test('reset clears simulated transaction state', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch', 'reset');

  assert.equal(state.draft, null);
  assert.equal(state.requests, 0);
  assert.equal(state.acknowledged, 0);
});

test('reset preserves monotonic session revision', () => {
  const state = sequence('capture', 'verify');

  const reset = execute(state, 'reset');

  assert.equal(reset.revision, state.revision + 1);
});

test('reset rejects stale commands', () => {
  const state = sequence('capture');

  assert.throws(() =>
    apply(state, {
      type: 'reset',
      expectedVersion: 0,
    }),
  );
});

test('every ordinary successful command adds an event', () => {
  let state = initial();

  for (const command of ['capture', 'correct', 'verify', 'dispatch', 'acknowledge']) {
    const count = state.events.length;

    state = execute(state, command);

    assert.equal(state.events.length, count + 1);
  }
});

test('unknown commands are rejected', () => {
  assert.throws(() =>
    apply(initial(), {
      type: 'override_safety',
      expectedVersion: 0,
    }),
  );
});

// --------------------------------------------------
// REQUIRED HARDENING
// These expose known gaps in the archived engine.
// --------------------------------------------------

test('repeated dispatch cannot create duplicate pending review requests', () => {
  const state = sequence('capture', 'correct', 'verify', 'dispatch');

  rejectWithoutMutation(state, 'dispatch');
});

test('reset retains prior audit events', () => {
  const state = sequence('capture', 'verify');

  const reset = execute(state, 'reset');

  for (const event of state.events) {
    assert.ok(reset.events.includes(event), `Missing audit event: ${event}`);
  }

  assert.equal(reset.events.length, state.events.length + 1);
});

// --------------------------------------------------
// RESET REVISION SECURITY
// --------------------------------------------------

test('reset rejects missing revision', () => {
  const state = sequence('capture');

  assert.throws(() =>
    apply(state, {
      type: 'reset',
    }),
  );
});

test('reset rejects future revision', () => {
  const state = sequence('capture');

  assert.throws(() =>
    apply(state, {
      type: 'reset',
      expectedVersion: state.revision + 1,
    }),
  );
});

test('reset rejects string revision', () => {
  const state = sequence('capture');

  assert.throws(() =>
    apply(state, {
      type: 'reset',
      expectedVersion: String(state.revision),
    }),
  );
});

test('reset rejects negative revision', () => {
  assert.throws(() =>
    apply(initial(), {
      type: 'reset',
      expectedVersion: -1,
    }),
  );
});

test('rejected reset preserves transaction state', () => {
  const state = sequence('capture', 'verify');
  const before = structuredClone(state);

  assert.throws(() =>
    apply(state, {
      type: 'reset',
      expectedVersion: 0,
    }),
  );

  assert.deepEqual(state, before);
});

test('stale reset cannot erase documented implant', () => {
  const state = sequence('capture', 'verify', 'confirm');

  const before = structuredClone(state);

  assert.throws(() =>
    apply(state, {
      type: 'reset',
      expectedVersion: 0,
    }),
  );

  assert.deepEqual(state, before);
  assert.equal(state.draft.status, 'documented');
});

test('old capture command cannot execute after reset', () => {
  const state = sequence('capture');
  const reset = execute(state, 'reset');

  assert.throws(() =>
    apply(reset, {
      type: 'capture',
      expectedVersion: 0,
    }),
  );
});

test('replayed reset cannot execute twice', () => {
  const state = sequence('capture');

  const command = {
    type: 'reset',
    expectedVersion: state.revision,
  };

  const reset = apply(state, command);

  assert.throws(() => apply(reset, command));
});

test('valid reset does not mutate previous state', () => {
  const state = sequence('capture', 'verify');
  const before = structuredClone(state);

  execute(state, 'reset');

  assert.deepEqual(state, before);
});

test('multiple resets preserve increasing revision', () => {
  let state = initial();

  for (let i = 1; i <= 100; i++) {
    state = execute(state, 'reset');

    assert.equal(state.revision, i);
  }
});
