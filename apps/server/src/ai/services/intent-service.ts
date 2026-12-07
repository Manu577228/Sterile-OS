import type { IntentProvider } from '../providers/intent-provider.js';

import { evaluateIntent, type VoiceActorRole } from '../safety/intent-gateway.js';

export class IntentService {
  constructor(private readonly provider: IntentProvider) {}

  async interpret(utterance: string, role: VoiceActorRole, revision: number, signal?: AbortSignal) {
    const text = utterance.trim();

    if (!text || text.length > 1000) {
      throw new Error('INVALID_UTTERANCE');
    }

    const started = performance.now();

    const intent = await this.provider.extractIntent(text, signal);

    const decision = evaluateIntent(intent, role, revision);

    return {
      provider: this.provider.name,
      intent,
      decision,
      latencyMs: Math.round(performance.now() - started),
      executed: false as const,
    };
  }
}
