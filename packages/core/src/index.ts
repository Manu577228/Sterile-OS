import { TransactionError } from './transaction-error.js';
import { parseCommand } from './command-validation.js';
export type Draft = {
  size: 4 | 5;
  lot: string;
  version: number;
  status: 'draft' | 'review_required' | 'pending_confirmation' | 'documented';
};
export type Action = {
  type: 'capture' | 'correct' | 'verify' | 'confirm' | 'dispatch' | 'acknowledge' | 'reset';
  expectedVersion?: number;
};
export type State = {
  draft: Draft | null;
  requests: number;
  acknowledged: number;
  events: string[];
  revision: number;
};
export const initial = (): State => ({
  draft: null,
  requests: 0,
  acknowledged: 0,
  events: ['Synthetic case initialized'],
  revision: 0,
});
export function apply(s: State, a: Action): State {
  a = parseCommand(a);

  if (a.type === 'reset') {
    if (a.expectedVersion !== s.revision) {
      throw new TransactionError('STALE_REVISION', 'Stale command revision');
    }

    return {
      ...initial(),
      revision: s.revision + 1,
      events: ['Simulation reset; prior history retained', ...s.events],
    };
  }
  if (a.expectedVersion !== s.revision)
    throw new TransactionError('STALE_REVISION', 'Stale command: refresh before retrying');
  let draft = s.draft,
    requests = s.requests,
    acknowledged = s.acknowledged,
    msg = '';
  switch (a.type) {
    case 'capture':
      if (draft)
        throw new TransactionError('INVALID_TRANSITION', 'Existing record cannot be overwritten');
      draft = { size: 4, lot: '8842-A', version: 1, status: 'draft' };
      msg = 'Size 4 draft captured';
      break;
    case 'correct':
      if (!draft || draft.status === 'documented')
        throw new TransactionError('INVALID_TRANSITION', 'No editable draft');
      draft = { size: 5, lot: '8849-B', version: draft.version + 1, status: 'draft' };
      msg = 'Previous draft superseded; size 5 captured';
      break;
    case 'verify':
      if (!draft || draft.status !== 'draft')
        throw new TransactionError('INVALID_TRANSITION', 'No unverified draft');
      draft = { ...draft, status: draft.size === 5 ? 'review_required' : 'pending_confirmation' };
      msg =
        draft.status === 'review_required'
          ? 'Synthetic material discrepancy — review required'
          : 'Demo rules complete; human confirmation required';
      break;
    case 'confirm':
      if (!draft || draft.status !== 'pending_confirmation')
        throw new TransactionError('INVALID_TRANSITION', 'Confirmation blocked');
      draft = { ...draft, status: 'documented' };
      msg = 'Simulated documentation confirmed';
      break;

    case 'dispatch':
      if (s.requests > s.acknowledged) {
        throw new TransactionError(
          'INVALID_TRANSITION',
          'A staff review request is already pending',
        );
      }
      if (!draft || draft.status !== 'review_required')
        throw new TransactionError('INVALID_TRANSITION', 'No active review discrepancy');
      requests++;
      msg = 'Simulated nurse review requested';
      break;
    case 'acknowledge':
      if (acknowledged >= requests)
        throw new TransactionError('INVALID_TRANSITION', 'No pending request');
      acknowledged++;
      msg = 'Simulated nurse acknowledgement';
      break;
    default:
      throw new TransactionError('INVALID_TRANSITION', 'Unknown command');
  }
  return { draft, requests, acknowledged, revision: s.revision + 1, events: [msg, ...s.events] };
}

export { parseCommand, CommandValidationError, COMMAND_TYPES } from './command-validation.js';

export {
  authorize,
  canExecute,
  AuthorizationError,
  type Actor,
  type ActorRole,
} from './authorization.js';

export { executeAuthorized } from './authorized-transaction.js';

export { TransactionError } from './transaction-error.js';

export * from './ledger.js';
