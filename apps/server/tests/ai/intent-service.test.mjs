import test from 'node:test';
import assert from 'node:assert/strict';

import { IntentService } from '../../dist/ai/services/intent-service.js';

function mockProvider(result) {
  return {
    name: 'mock',
    async extractIntent() {
      return result;
    },
  };
}

test('valid capture becomes an unexecuted proposal', async () => {
  const service = new IntentService(
    mockProvider({
      intent: 'capture',
      size: 4,
      lot: '8842-A',
    }),
  );

  const result = await service.interpret('Capture size four lot 8842-A', 'surgeon', 7);

  assert.equal(result.decision.status, 'proposal');
  assert.equal(result.decision.expectedVersion, 7);
  assert.equal(result.decision.requiresHumanApproval, true);
  assert.equal(result.executed, false);
  assert.equal(result.provider, 'mock');
});

test('unauthorized AI instruction is rejected', async () => {
  const service = new IntentService(
    mockProvider({
      intent: 'confirm',
      size: null,
      lot: null,
    }),
  );

  const result = await service.interpret('Confirm documentation', 'observer', 3);

  assert.equal(result.decision.status, 'rejected');
  assert.equal(result.decision.code, 'ROLE_FORBIDDEN');
  assert.equal(result.executed, false);
});

test('unknown implant cannot become a proposal', async () => {
  const service = new IntentService(
    mockProvider({
      intent: 'capture',
      size: 99,
      lot: 'UNKNOWN',
    }),
  );

  const result = await service.interpret('Capture size 99', 'surgeon', 0);

  assert.equal(result.decision.code, 'CATALOG_MISMATCH');
  assert.equal(result.executed, false);
});

test('empty utterances are rejected before inference', async () => {
  let called = false;

  const service = new IntentService({
    name: 'mock',
    async extractIntent() {
      called = true;
      throw new Error('UNEXPECTED_CALL');
    },
  });

  await assert.rejects(service.interpret('   ', 'surgeon', 0), /INVALID_UTTERANCE/);

  assert.equal(called, false);
});

test('oversized utterances are rejected', async () => {
  const service = new IntentService(mockProvider(null));

  await assert.rejects(service.interpret('x'.repeat(1001), 'surgeon', 0), /INVALID_UTTERANCE/);
});

test('provider errors propagate without execution', async () => {
  const service = new IntentService({
    name: 'mock',
    async extractIntent() {
      throw new Error('PROVIDER_UNAVAILABLE');
    },
  });

  await assert.rejects(service.interpret('Verify implant', 'surgeon', 0), /PROVIDER_UNAVAILABLE/);
});
