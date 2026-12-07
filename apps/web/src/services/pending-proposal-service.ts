import type { ProposalMetadata } from './approval-service';

export interface PendingProposal extends ProposalMetadata {
  decision: {
    status: 'proposal';
    command: string;
    expectedVersion: number;
    requiresHumanApproval: true;
    intent: {
      intent: string;
      size: number | null;
      lot: string | null;
    };
  };
}

export async function getPendingProposal(
  workspaceId: string,
  signal?: AbortSignal,
): Promise<PendingProposal | null> {
  const response = await fetch(
    `/api/workspaces/${encodeURIComponent(workspaceId)}/ai/pending`,
    {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: signal
        ? AbortSignal.any([
            signal,
            AbortSignal.timeout(5000),
          ])
        : AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Pending proposal request failed: HTTP ${response.status}`,
    );
  }

  const result = await response.json();

  if (result.proposal === null) {
    return null;
  }

  const proposal = result.proposal;

  if (
    !proposal ||
    typeof proposal.id !== 'string' ||
    !Number.isFinite(proposal.createdAt) ||
    !Number.isFinite(proposal.expiresAt) ||
    !Number.isInteger(proposal.expectedVersion) ||
    proposal.decision?.status !== 'proposal' ||
    proposal.decision?.requiresHumanApproval !== true ||
    proposal.decision.expectedVersion !== proposal.expectedVersion ||
    typeof proposal.decision.command !== 'string' ||
    !proposal.decision.intent
  ) {
    throw new Error('Invalid pending proposal response.');
  }

  return proposal;
}
