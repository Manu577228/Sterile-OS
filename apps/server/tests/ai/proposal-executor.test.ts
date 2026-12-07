import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { approveProposal, rejectProposal } from '../../src/ai/services/proposal-executor.js';

import {
  proposalRegistry,
  type AuthorizedProposal,
} from '../../src/ai/services/proposal-registry.js';

import type { PersistentRepository } from '../../src/repositories/persistent-repository.js';

function fixture() {
  const actor = {
    userId: randomUUID(),
    sessionId: randomUUID(),
    workspaceId: randomUUID(),
    role: 'surgeon',
  };

  const decision: AuthorizedProposal = {
    status: 'proposal',
    command: 'capture',
    expectedVersion: 12,
    requiresHumanApproval: true,
    intent: {
      intent: 'capture',
      size: 4,
      lot: '8842-A',
    },
  };

  const proposal = proposalRegistry.create(actor, decision);

  const calls: unknown[][] = [];

  const repository: PersistentRepository = {
    async get() {
      return undefined;
    },

    async execute(...args) {
      calls.push(args);
      throw new Error('TEST_TRANSACTION_BOUNDARY');
    },
  };

  return {
    actor,
    proposal,
    repository,
    calls,
  };
}

test('approval forwards exact stored command', async () => {
  const f = fixture();

  await assert.rejects(
    approveProposal(f.repository, f.proposal.id, f.actor),
    /TEST_TRANSACTION_BOUNDARY/,
  );

  assert.equal(f.calls.length, 1);

  assert.deepEqual(f.calls[0], [
    f.actor.workspaceId,
    {
      type: 'capture',
      expectedVersion: 12,
    },
    {
      id: f.actor.userId,
      role: 'surgeon',
    },
    f.proposal.id,
    f.actor.userId,
  ]);
});

test('duplicate approval cannot execute twice', async () => {
  const f = fixture();

  const results = await Promise.allSettled([
    approveProposal(f.repository, f.proposal.id, f.actor),
    approveProposal(f.repository, f.proposal.id, f.actor),
  ]);

  assert.equal(results.length, 2);
  assert.equal(f.calls.length, 1);
});

test('different user cannot approve proposal', async () => {
  const f = fixture();

  await assert.rejects(
    approveProposal(f.repository, f.proposal.id, {
      ...f.actor,
      userId: randomUUID(),
    }),
  );

  assert.equal(f.calls.length, 0);
  assert.ok(proposalRegistry.get(f.proposal.id, f.actor));
});

test('different session cannot approve proposal', async () => {
  const f = fixture();

  await assert.rejects(
    approveProposal(f.repository, f.proposal.id, {
      ...f.actor,
      sessionId: randomUUID(),
    }),
  );

  assert.equal(f.calls.length, 0);
});

test('different workspace cannot approve proposal', async () => {
  const f = fixture();

  await assert.rejects(
    approveProposal(f.repository, f.proposal.id, {
      ...f.actor,
      workspaceId: randomUUID(),
    }),
  );

  assert.equal(f.calls.length, 0);
});

test('observer cannot approve proposal', async () => {
  const f = fixture();

  await assert.rejects(
    approveProposal(f.repository, f.proposal.id, {
      ...f.actor,
      role: 'observer',
    }),
  );

  assert.equal(f.calls.length, 0);
});

test('rejected proposal cannot execute', async () => {
  const f = fixture();

  rejectProposal(f.proposal.id, f.actor);

  await assert.rejects(approveProposal(f.repository, f.proposal.id, f.actor));

  assert.equal(f.calls.length, 0);
});

test('failed execution consumes proposal', async () => {
  const f = fixture();

  await assert.rejects(
    approveProposal(f.repository, f.proposal.id, f.actor),
    /TEST_TRANSACTION_BOUNDARY/,
  );

  assert.equal(proposalRegistry.get(f.proposal.id, f.actor), null);
});
