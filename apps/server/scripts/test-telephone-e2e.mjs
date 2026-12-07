import twilio from 'twilio';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const rl = createInterface({
  input: process.stdin,
  output: process.stdout
});

const code = (await rl.question(
  'Enter fresh pairing code: '
)).trim();

rl.close();

if (!/^\d{6}$/.test(code)) {
  throw new Error('Invalid code');
}

const callSid = 'CA' + randomBytes(16).toString('hex');

async function send(path, fields) {
  const params = {
    AccountSid: process.env.TWILIO_ACCOUNT_SID,
    CallSid: callSid,
    ...fields
  };

  const url = new URL(
    path,
    process.env.TWILIO_PUBLIC_URL
  ).href;

  const signature = twilio.getExpectedTwilioSignature(
    process.env.TWILIO_AUTH_TOKEN,
    url,
    params
  );

  const response = await fetch(
    'http://127.0.0.1:4001' + path,
    {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Twilio-Signature': signature
      },
      body: new URLSearchParams(params)
    }
  );

  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }

  return response.text();
}

const pairing = await send('/twilio/pair', {
  Digits: code
});

if (!pairing.includes('Pairing successful')) {
  throw new Error('Pairing failed');
}

console.log('PASS: Caller authenticated');

const speech = await send('/twilio/speech', {
  SpeechResult: 'Capture implant size four lot 8842-A'
});

console.log(speech);

if (speech.includes('instruction has been prepared')) {
  console.log('PASS: Telephone proposal staged');
  console.log('Review the Nova dashboard now.');
} else {
  console.log('Proposal not staged. Check workflow state.');
  process.exitCode = 1;
}
