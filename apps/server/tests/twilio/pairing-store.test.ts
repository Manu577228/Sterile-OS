import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PairingStore,
} from '../../src/twilio/pairing-store.js';

const actor = {
  userId: 'surgeon-1',
  sessionId: 'session-1',
  workspaceId: 'workspace-1',
  role: 'surgeon',
};

const call = 'CA' + '1'.repeat(32);
const otherCall = 'CA' + '2'.repeat(32);

test('issues six-digit pairing code', () => {
  const store = new PairingStore();

  assert.match(store.issue(actor).code, /^\d{6}$/);
});

test('redeems valid code and binds actor', () => {
  const store = new PairingStore();
  const { code } = store.issue(actor);

  assert.deepEqual(store.redeem(call, code), actor);
  assert.deepEqual(store.getActor(call), actor);
});

test('rejects reused pairing code', () => {
  const store = new PairingStore();
  const { code } = store.issue(actor);

  store.redeem(call, code);

  assert.equal(store.redeem(otherCall, code), null);
});

test('rejects expired pairing code', () => {
  let now = 0;
  const store = new PairingStore(() => now);
  const { code } = store.issue(actor);

  now = 120000;

  assert.equal(store.redeem(call, code), null);
});

test('rejects observer pairing', () => {
  const store = new PairingStore();

  assert.throws(() =>
    store.issue({ ...actor, role: 'observer' })
  );
});

test('rejects administrator pairing', () => {
  const store = new PairingStore();

  assert.throws(() =>
    store.issue({ ...actor, role: 'admin' })
  );
});

test('rejects invalid call identifier', () => {
  const store = new PairingStore();
  const { code } = store.issue(actor);

  assert.equal(store.redeem('invalid', code), null);
});

test('locks after three failed attempts', () => {
  const store = new PairingStore(
    () => 0,
    () => '123456',
  );

  const { code } = store.issue(actor);

  for (let i = 0; i < 3; i++) {
    assert.equal(store.redeem(call, '000000'), null);
  }

  assert.equal(store.redeem(call, code), null);
});

test('expires call binding after ten minutes', () => {
  let now = 0;
  const store = new PairingStore(() => now);
  const { code } = store.issue(actor);

  store.redeem(call, code);

  now = 600000;

  assert.equal(store.getActor(call), null);
});

test('revokes active call', () => {
  const store = new PairingStore();
  const { code } = store.issue(actor);

  store.redeem(call, code);
  store.revoke(call);

  assert.equal(store.getActor(call), null);
});

test('revokes session bindings and pending codes', () => {
  const store = new PairingStore();

  store.redeem(call, store.issue(actor).code);

  const { code } = store.issue(actor);

  store.revokeSession(actor.sessionId);

  assert.equal(store.getActor(call), null);
  assert.equal(store.redeem(otherCall, code), null);
});

test('new code invalidates previous code', () => {
  let next = 123455;

  const store = new PairingStore(
    () => 0,
    () => String(++next),
  );

  const first = store.issue(actor);
  const second = store.issue(actor);

  assert.equal(store.redeem(call, first.code), null);

  assert.deepEqual(
    store.redeem(call, second.code),
    actor,
  );
});

test('prevents mutation of stored actor', () => {
  const store = new PairingStore();

  store.redeem(call, store.issue(actor).code);

  const result = store.getActor(call)!;
  result.role = 'admin';

  assert.equal(store.getActor(call)?.role, 'surgeon');
});

test('limits guessing across multiple calls', () => {
  const store = new PairingStore(
    () => 0,
    () => '123456',
  );

  const { code } = store.issue(actor);

  for (let i = 0; i < 10; i++) {
    const id = 'CA' + i.toString(16).padStart(32, '0');
    assert.equal(store.redeem(id, '000000'), null);
  }

  assert.equal(store.redeem(otherCall, code), null);
});
