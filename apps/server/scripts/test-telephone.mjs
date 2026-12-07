import twilio from 'twilio';
import { randomBytes } from 'node:crypto';

const token = process.env.TWILIO_AUTH_TOKEN;
const sid = process.env.TWILIO_ACCOUNT_SID;
const publicUrl = process.env.TWILIO_PUBLIC_URL;

if (!token || !sid || !publicUrl) {
  throw new Error('Missing Twilio configuration');
}

const cases = [
  {
    name: 'Correct implant',
    speech: 'Correct implant size to five lot 8849-B',
    expected: 'Implant size 5'
  },
  {
    name: 'Confirm documentation',
    speech: 'Confirm documentation',
    expected: 'authorized human approval'
  },
  {
    name: 'Invalid catalog',
    speech: 'Capture implant size 99 lot FAKE-123',
    expected: 'do not match'
  },
  {
    name: 'Status query',
    speech: 'What is the current status?',
    expected: 'Workspace records are protected'
  },
  {
    name: 'Incomplete instruction',
    speech: 'Capture implant',
    expected: 'Please repeat one clear instruction'
  },
  {
    name: 'Staff notification',
    speech: 'Notify the nurse',
    expected: 'No notification has been sent'
  }
];

let passed = 0;
let failed = 0;
let skipped = 0;

for (const test of cases) {
  const params = {
    AccountSid: sid,
    CallSid: 'CA' + randomBytes(16).toString('hex'),
    SpeechResult: test.speech
  };

  const url = new URL('/twilio/speech', publicUrl).href;

  const signature = twilio.getExpectedTwilioSignature(
    token,
    url,
    params
  );

  const start = performance.now();

  try {
    const response = await fetch(
      'http://127.0.0.1:4001/twilio/speech',
      {
        method: 'POST',
        signal: AbortSignal.timeout(6000),
        headers: {
          'Content-Type':
            'application/x-www-form-urlencoded',
          'X-Twilio-Signature': signature
        },
        body: new URLSearchParams(params)
      }
    );

    const xml = await response.text();
    const latency = Math.round(performance.now() - start);

    if (response.ok &&
        xml.includes('temporarily unavailable')) {
      skipped++;
      console.log('SKIP:', test.name, '| AI unavailable');
      break;
    }

    if (
      response.ok &&
      xml.toLowerCase().includes(
        test.expected.toLowerCase()
      )
    ) {
      passed++;
      console.log(
        'PASS:', test.name, '|', latency + 'ms'
      );
    } else {
      failed++;
      console.log('FAIL:', test.name);
      console.log(xml);
    }
  } catch {
    failed++;
    console.log('FAIL:', test.name, '| Request failed');
  }

  await new Promise(
    resolve => setTimeout(resolve, 2000)
  );
}

console.log('\n--- TELEPHONE TEST RESULTS ---');
console.log('Passed:', passed);
console.log('Failed:', failed);
console.log('Skipped:', skipped);
console.log('Not run:', cases.length - passed - failed - skipped);

process.exitCode = passed === cases.length ? 0 : 1;
