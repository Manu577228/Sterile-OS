import type { VoiceIntent } from '../intents/intent-contract.js';

export interface IntentProvider {
  readonly name: string;

  extractIntent(utterance: string, signal?: AbortSignal): Promise<VoiceIntent>;
}
