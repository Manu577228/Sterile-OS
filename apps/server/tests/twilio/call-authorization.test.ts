import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

import {
  pairingStore,
} from '../../src/twilio/pairing-store.js';

import {
  authorizeTelephoneCall,
} from '../../src/twilio/call-authorization.js';

function fixture() {
  const id = randomBytes(16).toString('hex');

  const actor = {
    userId: 'user-' + id,
    sessionId: 'session-' + id,
    workspaceId: 'workspace-' + id,
    role: 'surgeon',
  };

  const callSid = 'CA' + id;

  const { code } = pairingStore.issue(actor);

  assert.deepEqual(
    pairingStore.redeem(callSid, code),
    actor,
  );

  return { actor, callSid };
}

const valid = {
  isSessionActive: async () => true,
  getMembership: async () => ({
    role: 'surgeon',
  }),
};

test('accepts active authorized caller', async () => {
  const { actor, callSid } = fixture();

  assert.deepEqual(
    await authorizeTelephoneCall(callSid, valid),
    actor,
  );
});

test('rejects unpaired caller', async () => {
  const callSid = 'CA' + randomBytes(16).toString('hex');

  assert.equal(
    await authorizeTelephoneCall(callSid, valid),
    null,
  );
});

test('rejects expired or revoked session', async () => {
  const { callSid } = fixture();

  assert.equal(
    await authorizeTelephoneCall(callSid, {
      ...valid,
      isSessionActive: async () => false,
    }),
    null,
  );

  assert.equal(pairingStore.getActor(callSid), null);
});

test('rejects removed workspace membership', async () => {
  const { callSid } = fixture();

  assert.equal(
    await authorizeTelephoneCall(callSid, {
      ...valid,
      getMembership: async () => null,
    }),
    null,
  );

  assert.equal(pairingStore.getActor(callSid), null);
});

test('rejects changed role', async () => {
  const { callSid } = fixture();

  assert.equal(
    await authorizeTelephoneCall(callSid, {
      ...valid,
      getMembership: async () => ({
        role: 'observer',
      }),
    }),
    null,
  );
});

test('fails closed when database is unavailable', async () => {
  const { callSid } = fixture();

  assert.equal(
    await authorizeTelephoneCall(callSid, {
      ...valid,
      isSessionActive: async () => {
        throw new Error('Database unavailable');
      },
    }),
    null,
  );
});

test('rejects binding revoked during validation', async () => {
  const { callSid } = fixture();

  assert.equal(
    await authorizeTelephoneCall(callSid, {
      ...valid,
      getMembership: async () => {
        pairingStore.revoke(callSid);
        return { role: 'surgeon' };
      },
    }),
    null,
  );
});
