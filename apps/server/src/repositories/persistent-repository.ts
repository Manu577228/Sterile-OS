import type { Actor, State } from '@sterile/core';

export interface PersistentCommandResult {
  state: State;
  replayed: boolean;
}

export interface PersistentRepository {
  get(sessionId: string): Promise<State | undefined>;

  execute(
    sessionId: string,
    input: unknown,
    actor: Actor,
    requestKey: string,
    authenticatedUserId?: string,
  ): Promise<PersistentCommandResult>;
}
