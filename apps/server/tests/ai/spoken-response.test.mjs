import test from 'node:test';
import assert from 'node:assert/strict';

import { formatSpokenResponse } from '../../dist/voice/services/spoken-response.js';

test('capture response requires explicit approval', () => {
  const response = formatSpokenResponse({
    status: 'proposal',
    command: 'capture',
    expectedVersion: 12,
    requiresHumanApproval: true,
    intent: {
      intent: 'capture',
      size: 4,
      lot: '8842-A',
    },
  });

  assert.match(response, /proposal/i);
  assert.match(response, /Size 4/);
  assert.match(response, /8 8 4 2/);
  assert.match(response, /approve/i);
});

test('staff dispatch is not reported as executed', () => {
  const response = formatSpokenResponse({
    status: 'proposal',
    command: 'dispatch',
    expectedVersion: 12,
    requiresHumanApproval: true,
    intent: {
      intent: 'dispatch',
      size: null,
      lot: null,
    },
  });

  assert.match(response, /approve/i);
  assert.doesNotMatch(response, /successfully dispatched/i);
});

test('clarification requests missing details', () => {
  const response = formatSpokenResponse({
    status: 'clarification',
    code: 'INCOMPLETE_INSTRUCTION',
  });

  assert.match(response, /size and lot/i);
});

test('catalog rejection remains deterministic', () => {
  const response = formatSpokenResponse({
    status: 'rejected',
    code: 'CATALOG_MISMATCH',
  });

  assert.match(response, /synthetic demonstration catalog/i);
});

test('role restriction does not claim success', () => {
  const response = formatSpokenResponse({
    status: 'rejected',
    code: 'ROLE_FORBIDDEN',
  });

  assert.match(response, /does not permit/i);
  assert.match(response, /No changes/i);
});

test('status query does not invent implant information', () => {
  const response = formatSpokenResponse({
    status: 'query',
    intent: 'query_status',
  });

  assert.match(response, /workspace/i);
});
