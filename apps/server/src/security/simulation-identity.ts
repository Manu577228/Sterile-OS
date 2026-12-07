import type { Action, Actor } from '@sterile/core';

import { ApiError } from '../errors/api-error.js';

const actors = Object.freeze({
  surgeon: Object.freeze({
    id: 'simulation-surgeon-001',
    role: 'surgeon',
  } satisfies Actor),

  nurse: Object.freeze({
    id: 'simulation-nurse-001',
    role: 'nurse',
  } satisfies Actor),

  admin: Object.freeze({
    id: 'simulation-admin-001',
    role: 'admin',
  } satisfies Actor),
});

export function simulationEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.ENABLE_LOCAL_SIMULATION === 'true';
}

export function requireSimulation(): void {
  if (!simulationEnabled()) {
    throw new ApiError(403, 'SIMULATION_DISABLED', 'Local simulation is disabled');
  }
}

export function resolveSimulationActor(command: Action['type']): Actor {
  requireSimulation();

  switch (command) {
    case 'acknowledge':
      return actors.nurse;

    case 'reset':
      return actors.admin;

    default:
      return actors.surgeon;
  }
}
