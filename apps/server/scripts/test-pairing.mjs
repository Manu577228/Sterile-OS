import twilio from 'twilio';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const token = process.env.TWILIO_AUTH_TOKEN;
const sid = process.env.TWILIO_ACCOUNT_SID;
const publicUrl = process.env.TWILIO_PUBLIC_URL;

if (!token || !sid || !publicUrl) {
  throw new Error('Missing Twilio configuration');
}

const rl = createInterface({
  input: process.stdin,
  output: process.stdout
});

const code = (
  await rl.question('Enter fresh dashboard pairing code: ')
).trim();

rl.close();

if (!/^\d{6}$/.test(code)) {
  throw new Error('Invalid pairing code');
}

const callSid = () =>
  'CA' + randomBytes(16).toString('hex');

const firstCall = callSid();
const secondCall = callSid();

async function testPairing(id, digits) {
  const params = {
    AccountSid: sid,
    CallSid: id,
    Digits: digits
  };

  const url = new URL('/twilio/pair', publicUrl).href;

  const signature = twilio.getExpectedTwilioSignature(
    token,
    url,
    params
  );

  const response = await fetch(
    'http://127.0.0.1:4001/twilio/pair',
    {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Twilio-Signature': signature
      },
      body: new URLSearchParams(params)
    }
  );

  const xml = await response.text();

  return {
    status: response.status,
    paired: xml.includes('Pairing successful'),
    rejected: xml.includes('Pairing failed')
  };
}

const cases = [
  {
    name: 'Valid pairing code',
    id: firstCall,
    digits: code,
    expected: true
  },
  {
    name: 'Same-call replay',
    id: firstCall,
    digits: code,
    expected: false
  },
  {
    name: 'Cross-call replay',
    id: secondCall,
    digits: code,
    expected: false
  },
  {
    name: 'Malformed pairing code',
    id: callSid(),
    digits: '123',
    expected: false
  }
];

let passed = 0;

for (const test of cases) {
  const result = await testPairing(
    test.id,
    test.digits
  );

  const ok =
    result.status === 200 &&
    result.paired === test.expected &&
    (test.expected || result.rejected);

  if (ok) passed++;

  console.log(
    ok ? 'PASS:' : 'FAIL:',
    test.name,
    '| HTTP:', result.status,
    '| Paired:', result.paired
  );
}

console.log('\n--- PAIRING RESULTS ---');
console.log('Passed:', passed + '/' + cases.length);
console.log('Failed:', cases.length - passed);

process.exitCode = passed === cases.length ? 0 : 1;
