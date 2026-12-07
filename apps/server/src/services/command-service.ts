import {
  parseCommand,
  executeAuthorized,
  CommandValidationError,
  AuthorizationError,
  TransactionError,
  type Actor,
  type State,
} from '@sterile/core';

import { ApiError } from '../errors/api-error.js';

export function executeCommand(state: State, input: unknown, actor: Actor): State {
  try {
    const command = parseCommand(input);

    return executeAuthorized(state, command, actor);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof CommandValidationError) {
      throw new ApiError(400, 'INVALID_COMMAND', error.message);
    }

    if (error instanceof AuthorizationError) {
      throw new ApiError(403, 'FORBIDDEN', 'Action is not permitted');
    }

    if (error instanceof TransactionError) {
      throw new ApiError(409, error.code, error.message);
    }

    throw error;
  }
}
