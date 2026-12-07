import { apply, type State } from './index.js';

import { parseCommand } from './command-validation.js';

import { authorize, type Actor } from './authorization.js';

export function executeAuthorized(state: State, input: unknown, actor: Actor): State {
  const command = parseCommand(input);

  authorize(actor, command.type);

  return apply(state, command);
}
