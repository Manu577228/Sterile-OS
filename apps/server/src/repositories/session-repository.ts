import type { State } from '@sterile/core';

export interface SessionRepository {
  get(id: string): State | undefined;

  commit(id: string, expectedRevision: number, next: State): void;

  count(): number;
}

export class RepositoryError extends Error {
  constructor(
    public readonly code: 'REVISION_CONFLICT' | 'CAPACITY_REACHED' | 'INVALID_REVISION',
    message: string,
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}
