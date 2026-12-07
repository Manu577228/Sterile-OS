import type { Action, State } from '@sterile/core';

export class IdempotencyError extends Error {
  constructor(
    public readonly code:
      'INVALID_IDEMPOTENCY_KEY' | 'IDEMPOTENCY_CONFLICT' | 'IDEMPOTENCY_CAPACITY_REACHED',
    message: string,
  ) {
    super(message);
    this.name = 'IdempotencyError';
  }
}

interface Entry {
  fingerprint: string;
  result: State;
}

interface ExecutionResult {
  state: State;
  replayed: boolean;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parseIdempotencyKey(input: unknown): string {
  if (typeof input !== 'string' || !UUID_PATTERN.test(input)) {
    throw new IdempotencyError('INVALID_IDEMPOTENCY_KEY', 'Idempotency key must be a UUID v4');
  }

  return input.toLowerCase();
}

export function commandFingerprint(command: Action): string {
  return JSON.stringify([command.type, command.expectedVersion]);
}

export class MemoryIdempotencyStore {
  private readonly entries = new Map<string, Entry>();

  constructor(private readonly maximumEntries = 1000) {
    if (!Number.isSafeInteger(maximumEntries) || maximumEntries < 1) {
      throw new Error('Invalid idempotency capacity');
    }
  }

  execute(
    sessionId: string,
    actorId: string,
    rawKey: unknown,
    command: Action,
    operation: () => State,
  ): ExecutionResult {
    const key = parseIdempotencyKey(rawKey);

    const scope = JSON.stringify([sessionId, actorId, key]);

    const fingerprint = commandFingerprint(command);

    const existing = this.entries.get(scope);

    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        throw new IdempotencyError(
          'IDEMPOTENCY_CONFLICT',
          'Key has already been used for a different command',
        );
      }

      return {
        state: structuredClone(existing.result),
        replayed: true,
      };
    }

    if (this.entries.size >= this.maximumEntries) {
      throw new IdempotencyError(
        'IDEMPOTENCY_CAPACITY_REACHED',
        'Idempotency storage capacity reached',
      );
    }

    // An unsuccessful operation must not create
    // a successful idempotency entry.
    const state = operation();

    this.entries.set(scope, {
      fingerprint,
      result: structuredClone(state),
    });

    return {
      state: structuredClone(state),
      replayed: false,
    };
  }

  count(): number {
    return this.entries.size;
  }
}
