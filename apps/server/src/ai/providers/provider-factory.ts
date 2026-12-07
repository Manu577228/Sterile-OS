import type { IntentProvider } from './intent-provider.js';
import { GroqIntentProvider } from './groq-provider.js';

export function createIntentProvider(environment: NodeJS.ProcessEnv = process.env): IntentProvider {
  if (environment.AI_PROVIDER !== 'groq') {
    throw new Error('UNSUPPORTED_AI_PROVIDER');
  }

  if (environment.ENABLE_GROQ !== 'true') {
    throw new Error('GROQ_DISABLED');
  }

  const key = environment.GROQ_API_KEY?.trim();

  if (!key) {
    throw new Error('GROQ_API_KEY_REQUIRED');
  }

  return new GroqIntentProvider(key, environment.GROQ_MODEL || 'openai/gpt-oss-20b');
}
