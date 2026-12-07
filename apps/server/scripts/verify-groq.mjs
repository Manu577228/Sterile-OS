import dotenv from 'dotenv';

dotenv.config({
  path: new URL('../../../.env', import.meta.url),
  quiet: true,
});

const key = process.env.GROQ_API_KEY;
const model = process.env.GROQ_MODEL;

if (!key || !model) {
  throw new Error('Groq configuration missing.');
}

const started = performance.now();

try {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      model,
      reasoning_effort: 'low',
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
    const detail = await response.text();

    console.error('Groq HTTP status:', response.status);

    console.error('Groq error details:', detail.replaceAll(key, '[REDACTED]').slice(0, 2000));

    process.exitCode = 1;
  } else {
    const data = await response.json();

    const answer = data.choices?.[0]?.message?.content?.trim();

    const verified = answer === 'STERILE_OS_READY';

    console.table({
      provider: 'Groq',
      model,
      httpStatus: response.status,
      latencyMs: Math.round(performance.now() - started),
      response: answer,
      verified,
    });

    if (!verified) {
      process.exitCode = 1;
    } else {
      console.log('SUCCESS: Groq connectivity verified.');
    }
  }
} catch (error) {
  console.error('Groq connection failed:', error.name);
  process.exitCode = 1;
}
