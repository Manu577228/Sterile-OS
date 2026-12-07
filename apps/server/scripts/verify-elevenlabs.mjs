import dotenv from 'dotenv';

dotenv.config({
  path: new URL('../../../.env', import.meta.url),
  quiet: true,
});

const key = process.env.ELEVENLABS_API_KEY;

if (!key) {
  throw new Error('ELEVENLABS_API_KEY_REQUIRED');
}

const started = performance.now();

const response = await fetch(
  'https://api.elevenlabs.io/v2/voices?page_size=100',
  {
    headers: {
      'xi-api-key': key,
    },
    signal: AbortSignal.timeout(20000),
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

const data = await response.json();

const voices = (data.voices ?? []).map(voice => ({
  name: voice.name,
  voiceId: voice.voice_id,
  gender: voice.labels?.gender ?? 'unspecified',
  accent: voice.labels?.accent ?? 'unspecified',
}));

console.table(voices);

console.log('\nSTERILE OS / VOICE VERIFICATION');
console.log('Provider: ElevenLabs');
console.log('HTTP status:', response.status);
console.log('Available voices:', voices.length);
console.log(
  'Latency:',
  Math.round(performance.now() - started),
  'ms',
);

console.log('SUCCESS: ElevenLabs connectivity verified.');
