import {
  authorizeTelephoneCall,
  type CallAuthorizationDependencies,
} from './call-authorization.js';

import {
  evaluateIntent,
} from '../ai/safety/intent-gateway.js';

import {
  validateLifecycle,
} from '../ai/safety/lifecycle-validation.js';

import type {
  PersistentRepository,
} from '../repositories/persistent-repository.js';

export async function prepareTelephoneProposal(
  callSid: string,
  intent: unknown,
  authorization: CallAuthorizationDependencies,
  repository: PersistentRepository,
) {
  const actor = await authorizeTelephoneCall(
    callSid,
    authorization,
  );

  if (!actor) {
    return {
      status: 'rejected' as const,
      code: 'UNAUTHORIZED_CALL',
    };
  }

  const state = await repository.get(actor.workspaceId);

  if (!state) {
    return {
      status: 'rejected' as const,
      code: 'WORKSPACE_UNAVAILABLE',
    };
  }

  if (
    actor.role !== 'surgeon' &&
    actor.role !== 'nurse'
  ) {
    return {
      status: 'rejected' as const,
      code: 'ROLE_FORBIDDEN',
    };
  }

  const decision = evaluateIntent(
    intent,
    actor.role,
    state.revision,
  );

  if (decision.status !== 'proposal') {
    return {
      status: 'not_proposed' as const,
      decision,
    };
  }

  const lifecycle = validateLifecycle(decision, state);

  if (!lifecycle.allowed) {
    return {
      status: 'rejected' as const,
      code: 'INVALID_TRANSITION',
    };
  }

  const currentActor = await authorizeTelephoneCall(
    callSid,
    authorization,
  );

  if (
    !currentActor ||
    currentActor.userId !== actor.userId ||
    currentActor.sessionId !== actor.sessionId ||
    currentActor.workspaceId !== actor.workspaceId ||
    currentActor.role !== actor.role
  ) {
    return {
      status: 'rejected' as const,
      code: 'AUTHORIZATION_CHANGED',
    };
  }

  const latestState = await repository.get(
    actor.workspaceId,
  );

  if (
    !latestState ||
    latestState.revision !== state.revision
  ) {
    return {
      status: 'rejected' as const,
      code: 'STALE_REVISION',
    };
  }

  return {
    status: 'prepared' as const,
    actor: currentActor,
    decision,
    executed: false as const,
  };
}
