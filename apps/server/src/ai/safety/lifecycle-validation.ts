import type { State } from '@sterile/core';

import type { GatewayDecision } from './intent-gateway.js';

export interface LifecycleResult {
  allowed: boolean;
  reason: string | null;
}

export function validateLifecycle(decision: GatewayDecision, state: State): LifecycleResult {
  const allow = {
    allowed: true,
    reason: null,
  };

  const deny = (reason: string): LifecycleResult => ({
    allowed: false,
    reason,
  });

  if (decision.status !== 'proposal') {
    return allow;
  }

  if (decision.expectedVersion !== state.revision) {
    return deny('The workspace changed. Request a fresh proposal.');
  }

  const draft = state.draft;

  switch (decision.command) {
    case 'capture':
      return draft ? deny('An implant record already exists.') : allow;

    case 'correct':
      if (!draft) {
        return deny('There is no implant record to correct.');
      }

      return draft.status === 'documented'
        ? deny('A documented implant cannot be overwritten.')
        : allow;

    case 'verify':
      return draft?.status === 'draft' ? allow : deny('An unverified implant draft is required.');

    case 'confirm':
      return draft?.status === 'pending_confirmation'
        ? allow
        : deny('The implant must pass verification before confirmation.');

    case 'dispatch':
      if (draft?.status !== 'review_required') {
        return deny('There is no active synthetic review conflict.');
      }

      return state.requests > state.acknowledged
        ? deny('A staff review request is already pending.')
        : allow;

    case 'acknowledge':
      return state.requests > state.acknowledged
        ? allow
        : deny('There is no pending staff request.');

    default:
      return deny('Unsupported transaction.');
  }
}
