import dotenv from 'dotenv';

dotenv.config({
  path: new URL('../../../.env', import.meta.url),
  quiet: true,
});

const key = process.env.XAI_API_KEY;
const model = process.env.XAI_MODEL;

if (!key || !model) {
  throw new Error('Grok configuration missing');
}

const started = performance.now();

try {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'Respond with exactly STERILE_OS_READY.',
        },
        {
          role: 'user',
          content: 'Connection verification.',
        },
      ],
    }),
  });

  if (!response.ok) {
    console.error('Grok HTTP status:', response.status);

    const detail = await response.text();

    console.error(
      'Grok error details:',
      detail.replaceAll(key, '[REDACTED]').slice(0, 2000),
    );
    process.exitCode = 1;
  } else {
    const data = await response.json();

    const answer = data.choices?.[0]?.message?.content?.trim();

    const verified = answer === 'STERILE_OS_READY';

    console.table({
      provider: 'xAI',
      model,
      httpStatus: response.status,
      latencyMs: Math.round(performance.now() - started),
      response: answer,
      verified,
    });

    if (!verified) {
      process.exitCode = 1;
    } else {
      console.log('SUCCESS: Grok connectivity verified.');
    }
  }
} catch (error) {
  console.error('Grok connection failed:', error.name);
  process.exitCode = 1;
}
