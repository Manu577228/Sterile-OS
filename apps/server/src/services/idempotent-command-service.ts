import {
  initial,
  parseCommand,
  authorize,
  CommandValidationError,
  AuthorizationError,
  type Actor,
  type State,
} from '@sterile/core';

import { ApiError } from '../errors/api-error.js';

import { MemoryIdempotencyStore, IdempotencyError } from '../idempotency/idempotency-store.js';

import type { SessionRepository } from '../repositories/session-repository.js';

import { executeCommand } from './command-service.js';

interface CommandResult {
  state: State;
  replayed: boolean;
}

export function executeIdempotentCommand(
  repository: SessionRepository,
  idempotency: MemoryIdempotencyStore,
  sessionId: string,
  input: unknown,
  actor: Actor,
  key?: unknown,
): CommandResult {
  try {
    const command = parseCommand(input);

    // Authorization must occur before returning
    // any previously stored result.
    authorize(actor, command.type);

    function commit(): State {
      const current = repository.get(sessionId) ?? initial();

      const next = executeCommand(current, command, actor);

      repository.commit(sessionId, current.revision, next);

      return next;
    }

    // Backward compatibility for existing clients.
    if (key === undefined) {
      return {
        state: commit(),
        replayed: false,
      };
    }

    return idempotency.execute(sessionId, actor.id, key, command, commit);
  } catch (error) {
    if (error instanceof CommandValidationError) {
      throw new ApiError(400, 'INVALID_COMMAND', error.message);
    }

    if (error instanceof AuthorizationError) {
      throw new ApiError(403, 'FORBIDDEN', 'Action is not permitted');
    }

    if (error instanceof IdempotencyError) {
      const status =
        error.code === 'IDEMPOTENCY_CONFLICT'
          ? 409
          : error.code === 'INVALID_IDEMPOTENCY_KEY'
            ? 400
            : 503;

      throw new ApiError(status, error.code, error.message);
    }

    throw error;
  }
}
