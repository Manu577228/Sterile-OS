import type { Action } from './index.js';

export const COMMAND_TYPES = [
  'capture',
  'correct',
  'verify',
  'confirm',
  'dispatch',
  'acknowledge',
  'reset',
] as const satisfies readonly Action['type'][];

export class CommandValidationError extends Error {
  readonly code = 'INVALID_COMMAND';

  constructor(message: string) {
    super(message);
    this.name = 'CommandValidationError';
  }
}

const allowedCommands: ReadonlySet<string> = new Set(COMMAND_TYPES);

export function parseCommand(input: unknown): Action {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new CommandValidationError('Command must be an object');
  }

  const prototype = Object.getPrototypeOf(input);

  if (prototype !== Object.prototype && prototype !== null) {
    throw new CommandValidationError('Invalid command object');
  }

  const keys = Reflect.ownKeys(input);

  if (keys.length !== 2 || !keys.includes('type') || !keys.includes('expectedVersion')) {
    throw new CommandValidationError('Command must contain exactly type and expectedVersion');
  }

  const typeProperty = Object.getOwnPropertyDescriptor(input, 'type');

  const versionProperty = Object.getOwnPropertyDescriptor(input, 'expectedVersion');

  if (
    !typeProperty ||
    !versionProperty ||
    !('value' in typeProperty) ||
    !('value' in versionProperty)
  ) {
    throw new CommandValidationError('Command properties must contain plain values');
  }

  const type: unknown = typeProperty.value;
  const expectedVersion: unknown = versionProperty.value;

  if (typeof type !== 'string' || !allowedCommands.has(type)) {
    throw new CommandValidationError('Unsupported command type');
  }

  if (
    typeof expectedVersion !== 'number' ||
    !Number.isSafeInteger(expectedVersion) ||
    expectedVersion < 0
  ) {
    throw new CommandValidationError('Expected revision must be a non-negative safe integer');
  }

  return {
    type: type as Action['type'],
    expectedVersion,
  };
}
