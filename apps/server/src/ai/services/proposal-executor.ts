import type {
  PersistentRepository,
  PersistentCommandResult,
} from '../../repositories/persistent-repository.js';

import type { ProposalActor } from './proposal-store.js';

import { proposalRegistry } from './proposal-registry.js';

export class ProposalUnavailableError extends Error {
  readonly code = 'PROPOSAL_UNAVAILABLE';

  constructor() {
    super('Proposal is unavailable, expired, rejected, or already used.');

    this.name = 'ProposalUnavailableError';
  }
}

export async function approveProposal(
  repository: PersistentRepository,
  proposalId: string,
  actor: ProposalActor,
): Promise<PersistentCommandResult> {
  if (actor.role !== 'surgeon' && actor.role !== 'nurse') {
    throw new ProposalUnavailableError();
  }

  const proposal = proposalRegistry.consume(proposalId, actor);

  if (!proposal) {
    throw new ProposalUnavailableError();
  }

  const decision = proposal.decision;

  // Only server-stored data reaches the repository.
  const command = {
    type: decision.command,
    expectedVersion: decision.expectedVersion,
  };

  return repository.execute(
    actor.workspaceId,
    command,
    {
      id: actor.userId,
      role: actor.role,
    },
    proposal.id,
    actor.userId,
  );
}

export function rejectProposal(proposalId: string, actor: ProposalActor): void {
  if (!proposalRegistry.reject(proposalId, actor)) {
    throw new ProposalUnavailableError();
  }
}
