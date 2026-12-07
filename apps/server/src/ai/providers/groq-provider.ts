let groqCooldownUntil = 0;

import type { IntentProvider } from './intent-provider.js';

import { INTENT_SCHEMA, parseVoiceIntent, type VoiceIntent } from '../intents/intent-contract.js';

import { INTENT_SYSTEM_PROMPT } from '../prompts/intent-prompt.js';

export class GroqIntentProvider implements IntentProvider {
  readonly name = 'groq';

  constructor(
    private readonly apiKey: string,
    private readonly model = 'openai/gpt-oss-20b',
  ) {
    if (!apiKey.trim()) {
      throw new Error('GROQ_API_KEY_REQUIRED');
    }
  }

  async extractIntent(utterance: string, signal?: AbortSignal): Promise<VoiceIntent> {
    const text = utterance.trim();

    if (!text || text.length > 1000) {
      throw new Error('INVALID_UTTERANCE');
    }

    const timeout = AbortSignal.timeout(10000);

    const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;

    if (Date.now() < groqCooldownUntil) {
      throw new Error('GROQ_HTTP_429');
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: requestSignal,
      body: JSON.stringify({
        model: this.model,
        reasoning_effort: 'low',
        temperature: 0,
        max_completion_tokens: 1024,
        messages: [
          {
            role: 'system',
            content: INTENT_SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'sterile_voice_intent',
            strict: true,
            schema: INTENT_SCHEMA,
          },
        },
      }),
    });

    if (response.status === 429) {
      const header = response.headers.get('retry-after');
      const seconds = Number(header);

      const delay = header && Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 60_000;

      groqCooldownUntil = Math.max(groqCooldownUntil, Date.now() + delay);

      console.warn('[Groq] Rate limited', {
        retryAfterMs: delay,
        remainingRequests: response.headers.get('x-ratelimit-remaining-requests'),
        remainingTokens: response.headers.get('x-ratelimit-remaining-tokens'),
      });
    }

    if (!response.ok) {
      throw new Error(`GROQ_HTTP_${response.status}`);
    }

    const payload = await response.json();

    const choice = payload.choices?.[0];

    if (choice?.finish_reason !== 'stop') {
      throw new Error('INCOMPLETE_AI_RESPONSE');
    }

    const content = choice.message?.content;

    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('EMPTY_AI_RESPONSE');
    }

    return parseVoiceIntent(JSON.parse(content));
  }
}
