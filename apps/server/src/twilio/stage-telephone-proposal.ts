import {
  prepareTelephoneProposal,
} from './telephone-proposal.js';

import {
  authorizeTelephoneCall,
  type CallAuthorizationDependencies,
} from './call-authorization.js';

import {
  proposalRegistry,
} from '../ai/services/proposal-registry.js';

import type {
  PersistentRepository,
} from '../repositories/persistent-repository.js';

const activeCalls = new Set<string>();

export async function stageTelephoneProposal(
  callSid: string,
  intent: unknown,
  authorization: CallAuthorizationDependencies,
  repository: PersistentRepository,
) {
  if (
    activeCalls.has(callSid) ||
    activeCalls.size >= 4
  ) {
    return {
      status: 'rejected' as const,
      code: 'TELEPHONE_BUSY',
    };
  }

  activeCalls.add(callSid);

  try {
    const result = await prepareTelephoneProposal(
      callSid,
      intent,
      authorization,
      repository,
    );

    if (result.status !== 'prepared') {
      return result;
    }

    const actor = await authorizeTelephoneCall(
      callSid,
      authorization,
    );

    if (
      !actor ||
      actor.userId !== result.actor.userId ||
      actor.sessionId !== result.actor.sessionId ||
      actor.workspaceId !== result.actor.workspaceId ||
      actor.role !== result.actor.role
    ) {
      return {
        status: 'rejected' as const,
        code: 'AUTHORIZATION_CHANGED',
      };
    }

    const existing = proposalRegistry.findPending(actor);

    if (existing) {
      return {
        status: 'rejected' as const,
        code: 'PENDING_APPROVAL_EXISTS',
      };
    }

    const proposal = proposalRegistry.create(
      actor,
      result.decision,
    );

    console.log(
      '[Telephone] Proposal staged:',
      result.decision.command,
    );

    return {
      status: 'staged' as const,
      proposal: {
        id: proposal.id,
        createdAt: proposal.createdAt,
        expiresAt: proposal.expiresAt,
        expectedVersion:
          proposal.decision.expectedVersion,
      },
      executed: false as const,
    };

  } finally {
    activeCalls.delete(callSid);
  }
}
