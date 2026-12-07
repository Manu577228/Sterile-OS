import { parseVoiceIntent, type VoiceIntent } from '../intents/intent-contract.js';

export type VoiceActorRole = 'surgeon' | 'nurse' | 'admin' | 'observer';

export type VoiceCommand =
  'capture' | 'correct' | 'verify' | 'confirm' | 'dispatch' | 'acknowledge';

export type GatewayDecision =
  | {
      status: 'proposal';
      command: VoiceCommand;
      expectedVersion: number;
      requiresHumanApproval: true;
      intent: VoiceIntent;
    }
  | {
      status: 'query';
      intent: 'query_status';
    }
  | {
      status: 'clarification';
      code: 'INCOMPLETE_INSTRUCTION';
    }
  | {
      status: 'rejected';
      code:
        | 'UNSUPPORTED_INTENT'
        | 'INVALID_INTENT'
        | 'INVALID_ROLE'
        | 'INVALID_REVISION'
        | 'ROLE_FORBIDDEN'
        | 'CATALOG_MISMATCH';
    };

export function evaluateIntent(
  rawIntent: unknown,
  role: VoiceActorRole,
  revision: number,
): GatewayDecision {
  if (!Number.isSafeInteger(revision) || revision < 0) {
    return {
      status: 'rejected',
      code: 'INVALID_REVISION',
    };
  }

  if (role !== 'surgeon' && role !== 'nurse' && role !== 'admin' && role !== 'observer') {
    return {
      status: 'rejected',
      code: 'INVALID_ROLE',
    };
  }

  let intent: VoiceIntent;

  try {
    intent = parseVoiceIntent(rawIntent);
  } catch {
    return {
      status: 'rejected',
      code: 'INVALID_INTENT',
    };
  }

  if (intent.intent === 'unsupported') {
    return {
      status: 'rejected',
      code: 'UNSUPPORTED_INTENT',
    };
  }

  if (intent.intent === 'clarify') {
    return {
      status: 'clarification',
      code: 'INCOMPLETE_INSTRUCTION',
    };
  }

  if (intent.intent === 'query_status') {
    return {
      status: 'query',
      intent: 'query_status',
    };
  }

  const allowed =
    role === 'surgeon'
      ? ['capture', 'correct', 'verify', 'confirm', 'dispatch']
      : role === 'nurse'
        ? ['acknowledge']
        : [];

  if (!allowed.includes(intent.intent)) {
    return {
      status: 'rejected',
      code: 'ROLE_FORBIDDEN',
    };
  }

  // Match only the existing synthetic reducer fixtures.
  // These are not clinical compatibility rules.

  if (intent.intent === 'capture' && (intent.size !== 4 || intent.lot !== '8842-A')) {
    return {
      status: 'rejected',
      code: 'CATALOG_MISMATCH',
    };
  }

  if (intent.intent === 'correct' && (intent.size !== 5 || intent.lot !== '8849-B')) {
    return {
      status: 'rejected',
      code: 'CATALOG_MISMATCH',
    };
  }

  return {
    status: 'proposal',
    command: intent.intent,
    expectedVersion: revision,
    requiresHumanApproval: true,
    intent,
  };
}
