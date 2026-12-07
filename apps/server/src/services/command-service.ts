import {
  parseCommand,
  executeAuthorized,
  CommandValidationError,
  AuthorizationError,
  type Actor,
  type State,
} from '@sterile/core';

import { ApiError } from '../errors/api-error.js';

export function executeCommand(state: State, input: unknown, actor: Actor): State {
  try {
    const command = parseCommand(input);

    if (command.expectedVersion !== state.revision) {
      throw new ApiError(409, 'STALE_REVISION', 'Session has changed. Refresh before retrying.');
    }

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

    throw error;
  }
}
