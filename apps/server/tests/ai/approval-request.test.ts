import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { parseApprovalRequest } from '../../src/ai/services/approval-request.js';

const id = randomUUID();

test('accepts a valid proposal ID', () => {
  assert.equal(parseApprovalRequest({ proposalId: id }), id);
});

test('normalizes uppercase UUID', () => {
  assert.equal(
    parseApprovalRequest({
      proposalId: id.toUpperCase(),
    }),
    id,
  );
});

const invalid = [
  null,
  undefined,
  [],
  {},
  id,
  { proposalId: '' },
  { proposalId: 123 },
  { proposalId: '../admin' },
  { proposalId: id, role: 'surgeon' },
  { proposalId: id, size: 5 },
  { proposalId: id, lot: '8849-B' },
  { proposalId: id, expectedVersion: 12 },
  { proposalId: id, command: 'confirm' },
  { proposalId: id, overrideSafety: true },
];

invalid.forEach((input, index) => {
  test(`rejects invalid request ${index + 1}`, () => {
    assert.equal(parseApprovalRequest(input), null);
  });
});
