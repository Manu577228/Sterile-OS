import type { Action } from './index.js';

export type ActorRole = 'surgeon' | 'nurse' | 'agent' | 'admin' | 'observer';

export interface Actor {
  readonly id: string;
  readonly role: ActorRole;
}

export class AuthorizationError extends Error {
  readonly code = 'FORBIDDEN';

  constructor(message = 'Action is not permitted') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export function canExecute(role: unknown, command: unknown): boolean {
  switch (role) {
    case 'surgeon':
      return (
        command === 'capture' ||
        command === 'correct' ||
        command === 'verify' ||
        command === 'confirm' ||
        command === 'dispatch'
      );

    case 'nurse':
      return command === 'acknowledge';

    case 'admin':
      return command === 'reset';

    case 'agent':
    case 'observer':
    default:
      return false;
  }
}

export function authorize(actor: Actor, command: Action['type']): void {
  if (
    !actor ||
    typeof actor !== 'object' ||
    typeof actor.id !== 'string' ||
    actor.id.trim().length === 0 ||
    actor.id.length > 128
  ) {
    throw new AuthorizationError('Valid actor identity is required');
  }

  if (!canExecute(actor.role, command)) {
    throw new AuthorizationError();
  }
}
