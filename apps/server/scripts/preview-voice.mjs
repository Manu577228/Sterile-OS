import dotenv from 'dotenv';
import { writeFileSync } from 'node:fs';

dotenv.config({
  path: new URL('../../../.env', import.meta.url),
  quiet: true,
});

const key = process.env.ELEVENLABS_API_KEY;
const voiceId = process.argv[2];

if (!key) {
  throw new Error('ELEVENLABS_API_KEY_REQUIRED');
}

if (!voiceId || !/^[a-zA-Z0-9_-]+$/.test(voiceId)) {
  throw new Error('INVALID_VOICE_ID');
}

const started = performance.now();

const response = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
  {
    method: 'POST',
    headers: {
      'xi-api-key': key,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      text:
        'Hello, Doctor. I am Sterile Intelligence. ' +
        'I have prepared an implant capture proposal. ' +
        'Size four. Lot eight eight four two, A. ' +
        'Please review the details before confirming.',
      model_id: 'eleven_flash_v2_5',
      voice_settings: {
        stability: 0.55,
        similarity_boost: 0.8,
        style: 0,
        use_speaker_boost: true,
        speed: 0.95,
      },
    }),
  },
);

if (!response.ok) {
  console.error('HTTP status:', response.status);

  console.error(
    (await response.text())
      .replaceAll(key, '[REDACTED]')
      .slice(0, 2000),
  );

  process.exit(1);
}

const contentType =
  response.headers.get('content-type') ?? '';

if (!contentType.startsWith('audio/')) {
  throw new Error('INVALID_AUDIO_RESPONSE');
}

const audio = Buffer.from(
  await response.arrayBuffer()
);

if (!audio.length) {
  throw new Error('EMPTY_AUDIO_RESPONSE');
}

const output = `/tmp/sterile-voice-${voiceId}.mp3`;

writeFileSync(output, audio, {
  mode: 0o600,
});

console.table({
  provider: 'ElevenLabs',
  model: 'eleven_flash_v2_5',
  voiceId,
  audioBytes: audio.length,
  generationMs: Math.round(
    performance.now() - started
  ),
  output,
});

console.log('SUCCESS: Neural voice generated.');
