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
  provider: 'mithi';
  voice: string;
  contentType: 'audio/wav';
  latencyMs: number;
  audioBase64: string;
  cacheHit?: boolean;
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
    `/api/workspaces/${encodeURIComponent(workspaceId)}/ai/interpret?voice=${voiceEnabled}`,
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
    throw new AIRequestError(
      response.status,
      errorMessages[response.status] ?? 'AI request failed.',
    );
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

  return result as AIResponse;
}
