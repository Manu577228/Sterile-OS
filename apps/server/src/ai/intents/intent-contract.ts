export const INTENT_TYPES = [
  'capture',
  'correct',
  'verify',
  'confirm',
  'dispatch',
  'acknowledge',
  'query_status',
  'clarify',
  'unsupported',
] as const;

export type IntentType = (typeof INTENT_TYPES)[number];

export interface VoiceIntent {
  intent: IntentType;
  size: number | null;
  lot: string | null;
}

export const INTENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['intent', 'size', 'lot'],
  properties: {
    intent: {
      type: 'string',
      enum: [...INTENT_TYPES],
    },
    size: {
      type: ['integer', 'null'],
    },
    lot: {
      type: ['string', 'null'],
    },
  },
};

export function parseVoiceIntent(value: unknown): VoiceIntent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('INVALID_INTENT_OBJECT');
  }

  const record = value as Record<string, unknown>;

  if (
    Object.keys(record).length !== 3 ||
    !Object.hasOwn(record, 'intent') ||
    !Object.hasOwn(record, 'size') ||
    !Object.hasOwn(record, 'lot')
  ) {
    throw new Error('INVALID_INTENT_FIELDS');
  }

  const { intent, size } = record;
  let { lot } = record;
  if ((intent === 'capture' || intent === 'correct') && typeof lot === 'string') {
    const match = /^([0-9]+)(?:\s*-\s*|\s*)([A-Za-z])$/.exec(lot.trim());
    if (match) lot = match[1] + '-' + match[2].toUpperCase();
  }

  if (typeof intent !== 'string' || !INTENT_TYPES.includes(intent as IntentType)) {
    throw new Error('INVALID_INTENT_TYPE');
  }

  if (
    size !== null &&
    (typeof size !== 'number' || !Number.isSafeInteger(size) || size < 1 || size > 100)
  ) {
    throw new Error('INVALID_IMPLANT_SIZE');
  }

  if (lot !== null && (typeof lot !== 'string' || !/^[A-Z0-9-]{1,40}$/.test(lot))) {
    throw new Error('INVALID_IMPLANT_LOT');
  }

  const requiresImplant = intent === 'capture' || intent === 'correct';

  if (requiresImplant && (size === null || lot === null)) {
    return {
      intent: 'clarify',
      size: null,
      lot: null,
    };
  }

  if (!requiresImplant && (size !== null || lot !== null)) {
    throw new Error('UNEXPECTED_IMPLANT_FIELDS');
  }

  return {
    intent: intent as IntentType,
    size: size as number | null,
    lot: lot as string | null,
  };
}
