import {
  pairingStore,
  type PairingActor,
} from './pairing-store.js';

export interface CallAuthorizationDependencies {
  isSessionActive(
    sessionId: string,
    userId: string,
  ): Promise<boolean>;

  getMembership(
    workspaceId: string,
    userId: string,
  ): Promise<{ role: string } | null>;
}

export async function authorizeTelephoneCall(
  callSid: string,
  dependencies: CallAuthorizationDependencies,
): Promise<PairingActor | null> {

  const actor = pairingStore.getActor(callSid);

  if (!actor) {
    return null;
  }

  if (!['surgeon', 'nurse'].includes(actor.role)) {
    pairingStore.revoke(callSid);
    return null;
  }

  try {
    const active = await dependencies.isSessionActive(
      actor.sessionId,
      actor.userId,
    );

    if (!active) {
      pairingStore.revoke(callSid);
      return null;
    }

    const membership = await dependencies.getMembership(
      actor.workspaceId,
      actor.userId,
    );

    if (!membership || membership.role !== actor.role) {
      pairingStore.revoke(callSid);
      return null;
    }

    const current = pairingStore.getActor(callSid);

    if (
      !current ||
      current.userId !== actor.userId ||
      current.sessionId !== actor.sessionId ||
      current.workspaceId !== actor.workspaceId ||
      current.role !== actor.role
    ) {
      return null;
    }

    return current;

  } catch {
    return null;
  }
}
