import type { State } from '@sterile/core';

import { RepositoryError, type SessionRepository } from './session-repository.js';

export class MemorySessionRepository implements SessionRepository {
  private readonly sessions = new Map<string, State>();

  constructor(private readonly maximumSessions = 200) {
    if (!Number.isSafeInteger(maximumSessions) || maximumSessions < 1) {
      throw new Error('Invalid session capacity');
    }
  }

  get(id: string): State | undefined {
    const state = this.sessions.get(id);

    return state ? structuredClone(state) : undefined;
  }

  commit(id: string, expectedRevision: number, next: State): void {
    const current = this.sessions.get(id);

    const revision = current?.revision ?? 0;

    if (revision !== expectedRevision) {
      throw new RepositoryError('REVISION_CONFLICT', 'Session revision changed before commit');
    }

    if (!Number.isSafeInteger(next.revision) || next.revision !== revision + 1) {
      throw new RepositoryError('INVALID_REVISION', 'Invalid next session revision');
    }

    if (!current && this.sessions.size >= this.maximumSessions) {
      throw new RepositoryError('CAPACITY_REACHED', 'Simulation session capacity reached');
    }

    this.sessions.set(id, structuredClone(next));
  }

  count(): number {
    return this.sessions.size;
  }
}
