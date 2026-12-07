export interface GeneratedAudio {
  audio: Buffer;
  contentType: 'audio/mpeg';
  latencyMs: number;
  provider: 'elevenlabs';
  voice: string;
}

export class ElevenLabsProvider {
  constructor(
    private readonly apiKey: string,
    private readonly voiceId: string,
    private readonly voiceName = 'Bella',
    private readonly model = 'eleven_flash_v2_5',
  ) {
    if (!apiKey.trim()) {
      throw new Error('ELEVENLABS_API_KEY_REQUIRED');
    }

    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(voiceId)) {
      throw new Error('INVALID_VOICE_ID');
    }
  }

  async generate(text: string, signal?: AbortSignal): Promise<GeneratedAudio> {
    const message = text.trim();

    if (!message || message.length > 1000) {
      throw new Error('INVALID_SPEECH_TEXT');
    }

    const started = performance.now();

    const timeout = AbortSignal.timeout(20000);

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': this.apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        body: JSON.stringify({
          text: message,
          model_id: this.model,
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.8,
            speed: 0.95,
          },
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`ELEVENLABS_HTTP_${response.status}`);
    }

    const contentType = response.headers.get('content-type') ?? '';

    if (!contentType.startsWith('audio/mpeg')) {
      throw new Error('INVALID_AUDIO_RESPONSE');
    }

    const audio = Buffer.from(await response.arrayBuffer());

    if (!audio.length || audio.length > 5000000) {
      throw new Error('INVALID_AUDIO_SIZE');
    }

    return {
      audio,
      contentType: 'audio/mpeg',
      latencyMs: Math.round(performance.now() - started),
      provider: 'elevenlabs',
      voice: this.voiceName,
    };
  }
}

export function createVoiceProvider(
  environment: NodeJS.ProcessEnv = process.env,
): ElevenLabsProvider {
  if (environment.TTS_PROVIDER !== 'elevenlabs' || environment.ENABLE_ELEVENLABS !== 'true') {
    throw new Error('VOICE_PROVIDER_DISABLED');
  }

  return new ElevenLabsProvider(
    environment.ELEVENLABS_API_KEY ?? '',
    environment.ELEVENLABS_VOICE_ID ?? '',
    environment.ELEVENLABS_VOICE_NAME || 'Bella',
    environment.ELEVENLABS_MODEL || 'eleven_flash_v2_5',
  );
}
