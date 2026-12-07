import { test } from 'node:test';
import assert from 'node:assert/strict';

import type { State } from '@sterile/core';

import { validateLifecycle } from '../../src/ai/safety/lifecycle-validation.js';

import type { AuthorizedProposal } from '../../src/ai/services/proposal-registry.js';

function state(
  status?: 'draft' | 'review_required' | 'pending_confirmation' | 'documented',
  requests = 0,
  acknowledged = 0,
): State {
  return {
    revision: 12,
    draft: status
      ? {
          size: 4,
          lot: '8842-A',
          version: 1,
          status,
        }
      : null,
    requests,
    acknowledged,
    events: [],
  };
}

function proposal(command: AuthorizedProposal['command']): AuthorizedProposal {
  return {
    status: 'proposal',
    command,
    expectedVersion: 12,
    requiresHumanApproval: true,
    intent: {
      intent: command,
      size: command === 'capture' ? 4 : command === 'correct' ? 5 : null,
      lot: command === 'capture' ? '8842-A' : command === 'correct' ? '8849-B' : null,
    },
  };
}

test('capture allowed in empty workspace', () => {
  assert.equal(validateLifecycle(proposal('capture'), state()).allowed, true);
});

test('capture blocked when implant exists', () => {
  assert.equal(validateLifecycle(proposal('capture'), state('draft')).allowed, false);
});

test('documented record cannot be corrected', () => {
  assert.equal(validateLifecycle(proposal('correct'), state('documented')).allowed, false);
});

test('verification allowed for draft', () => {
  assert.equal(validateLifecycle(proposal('verify'), state('draft')).allowed, true);
});

test('confirmation blocked before verification', () => {
  assert.equal(validateLifecycle(proposal('confirm'), state('draft')).allowed, false);
});

test('verified record can request confirmation', () => {
  assert.equal(validateLifecycle(proposal('confirm'), state('pending_confirmation')).allowed, true);
});

test('material conflict blocks confirmation', () => {
  assert.equal(validateLifecycle(proposal('confirm'), state('review_required')).allowed, false);
});

test('duplicate staff dispatch blocked', () => {
  assert.equal(
    validateLifecycle(proposal('dispatch'), state('review_required', 1, 0)).allowed,
    false,
  );
});

test('pending request can be acknowledged', () => {
  assert.equal(
    validateLifecycle(proposal('acknowledge'), state('review_required', 1, 0)).allowed,
    true,
  );
});

test('stale revision blocks proposal', () => {
  assert.equal(
    validateLifecycle({ ...proposal('capture'), expectedVersion: 11 }, state()).allowed,
    false,
  );
});
