import { parseCommand, CommandValidationError, type State } from '@sterile/core';

import { ApiError } from '../errors/api-error.js';

import { requireSimulation, resolveSimulationActor } from '../security/simulation-identity.js';

import { executeCommand } from './command-service.js';

export function executeSimulationCommand(state: State, input: unknown): State {
  requireSimulation();

  try {
    const command = parseCommand(input);

    const actor = resolveSimulationActor(command.type);

    return executeCommand(state, command, actor);
  } catch (error) {
    if (error instanceof CommandValidationError) {
      throw new ApiError(400, 'INVALID_COMMAND', error.message);
    }

    throw error;
  }
}
