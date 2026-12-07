export interface NovaAudio {
  audio: Buffer;
  contentType: 'audio/wav';
  latencyMs: number;
  provider: 'mithi';
  voice: string;
}

export class MithiProvider {
  constructor(private readonly token: string, private readonly endpoint = 'http://127.0.0.1:8765/synthesize') {
    if (token.length < 32) {
      throw new Error('NOVA_LOCAL_TOKEN_REQUIRED');
    }
  }

  async generate(text: string, signal?: AbortSignal): Promise<NovaAudio> {
    const message = text.trim();

    if (!message || message.length > 1000) {
      throw new Error('INVALID_SPEECH_TEXT');
    }

    const started = performance.now();
    const timeout = AbortSignal.timeout(30000);

    const response = await fetch(this.endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        Accept: 'audio/wav',
      },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: JSON.stringify({
        text: message,
      }),
    });

    if (!response.ok) {
      throw new Error(`NOVA_HTTP_${response.status}`);
    }

    const contentType = response.headers.get('content-type') ?? '';

    if (!contentType.startsWith('audio/wav')) {
      throw new Error('INVALID_AUDIO_RESPONSE');
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('EMPTY_AUDIO_RESPONSE');
    const chunks: Buffer[] = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > 5000000) throw new Error('AUDIO_TOO_LARGE');
        chunks.push(Buffer.from(value));
      }
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
    const audio = Buffer.concat(chunks, total);

    if (
      audio.length < 44 ||
      audio.length > 5000000 ||
      audio.toString('ascii', 0, 4) !== 'RIFF' ||
      audio.toString('ascii', 8, 12) !== 'WAVE'
    ) {
      throw new Error('INVALID_WAV_AUDIO');
    }

    return {
      audio,
      contentType: 'audio/wav',
      latencyMs: Math.round(performance.now() - started),
      provider: 'mithi',
      voice: 'Nova',
    };
  }
}

export function createVoiceProvider() {
  if (process.env.NOVA_TTS_PROVIDER !== 'mithi') {
    throw new Error('NOVA_PROVIDER_DISABLED');
  }

  const configured = process.env.NOVA_TTS_URL?.trim() || 'http://127.0.0.1:8765';
  const url = new URL(configured);
  const local = url.origin === 'http://127.0.0.1:8765';
  const tunnel = url.protocol === 'https:' && /^[a-z0-9-]+\.trycloudflare\.com$/.test(url.hostname) && !url.port;
  if ((!local && !tunnel) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('INVALID_NOVA_TTS_URL');
  }
  return new MithiProvider(process.env.NOVA_LOCAL_TOKEN ?? '', new URL('/synthesize', url).href);
}
