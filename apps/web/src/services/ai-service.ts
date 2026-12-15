import type { ProposalMetadata } from './approval-service';
export type IntentType =
  | 'capture'
  | 'correct'
  | 'verify'
  | 'confirm'
  | 'dispatch'
  | 'acknowledge'
  | 'query_status'
  | 'clarify'
  | 'unsupported';

export interface VoiceIntent {
  intent: IntentType;
  size: number | null;
  lot: string | null;
}

export type AIDecision =
  | {
      status: 'proposal';
      command: Exclude<IntentType, 'query_status' | 'clarify' | 'unsupported'>;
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
      code: string;
    }
  | {
      status: 'rejected';
      code: string;
    };

export interface NeuralSpeech {
  provider: 'mithi' | 'avni';
  voice: string;
  contentType: 'audio/wav' | 'audio/mpeg';
  latencyMs: number;
  audioBase64: string;
  audioUrl?: string;
  cacheHit?: boolean;
  recorded?: boolean;
}

export interface AIResponse {
  proposal?: ProposalMetadata | null;
  speech?: NeuralSpeech | null;
  speechError?: string | null;
  workspaceId: string;
  revision: number;
  provider: string;
  intent: VoiceIntent;
  decision: AIDecision;
  latencyMs: number;
  executed: false;
}

export class AIRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AIRequestError';
  }
}

const errorMessages: Record<number, string> = {
  400: 'Enter a valid documentation instruction.',
  401: 'Your session has expired. Please sign in.',
  403: 'You do not have access to this workspace.',
  404: 'Workspace or AI endpoint unavailable.',
  409: 'Workspace changed. Please retry your instruction.',
  429: 'AI request limit reached. Please try again shortly.',
  503: 'AI intelligence is temporarily unavailable.',
};

async function loadRecordedSpeech(decision: AIDecision, signal?: AbortSignal): Promise<NeuralSpeech | null> {
  let key: string;
  switch (decision.status) {
    case 'proposal':
      if (!['capture', 'correct', 'verify', 'confirm', 'dispatch', 'acknowledge'].includes(decision.command)) return null;
      key = decision.command;
      break;
    case 'query': key = 'query'; break;
    case 'clarification': key = 'clarification'; break;
    case 'rejected':
      key = decision.code === 'CATALOG_MISMATCH' ? 'catalog' :
        decision.code === 'ROLE_FORBIDDEN' ? 'forbidden' : 'rejected';
      break;
    default: return null;
  }
  if (signal?.aborted) return null;
  return {
    provider: 'avni',
    voice: 'Avni',
    contentType: 'audio/mpeg',
    latencyMs: 0,
    recorded: true,
    audioBase64: '',
    audioUrl: '/nova/avni/' + key + '.mp3',
  };
}

export async function interpretUtterance(
  workspaceId: string,
  utterance: string,
  signal?: AbortSignal,
  voiceEnabled = true,
): Promise<AIResponse> {
  const text = utterance.trim();

  if (!workspaceId || !text || text.length > 1000) {
    throw new Error('Invalid workspace or instruction.');
  }

  const timeout = AbortSignal.timeout(50000);

  const response = await fetch(
    `/api/workspaces/${encodeURIComponent(workspaceId)}/ai/interpret?voice=${voiceEnabled && !import.meta.env.PROD}`,
    {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        utterance: text,
      }),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    },
  );

  if (!response.ok) {
    let message = errorMessages[response.status] ?? 'AI request failed.';
    if (response.status === 409) {
      const payload = await response.json().catch(() => null);
      if (payload?.error?.code === 'INVALID_TRANSITION' &&
          typeof payload.error.message === 'string' &&
          payload.error.message.trim().length > 0 &&
          payload.error.message.length <= 300) {
        message = payload.error.message;
      }
    }
    throw new AIRequestError(response.status, message);
  }

  const result = await response.json();

  if (
    !result ||
    result.workspaceId !== workspaceId ||
    result.executed !== false ||
    !Number.isSafeInteger(result.revision) ||
    result.revision < 0 ||
    typeof result.latencyMs !== 'number' ||
    !Number.isFinite(result.latencyMs) ||
    result.latencyMs < 0 ||
    typeof result.provider !== 'string' ||
    !result.intent ||
    !result.decision ||
    !['proposal', 'query', 'clarification', 'rejected'].includes(result.decision.status)
  ) {
    throw new Error('Invalid AI response.');
  }

  if (import.meta.env.PROD && voiceEnabled) {
    result.speech = await loadRecordedSpeech(result.decision, signal);
  }
  return result as AIResponse;
}
