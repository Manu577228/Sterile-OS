import dotenv from 'dotenv';
import twilio from 'twilio';
import { fileURLToPath } from 'node:url';

dotenv.config({
  path: fileURLToPath(
    new URL('../../../.env', import.meta.url)
  ),
  quiet: true,
});

const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
const token = process.env.TWILIO_AUTH_TOKEN?.trim();
const phone = process.env.TWILIO_PHONE_NUMBER?.trim();

if (!sid || !token) {
  console.error('FAIL: Missing SID or Auth Token in .env');
  process.exit(1);
}

const client = twilio(sid, token, {
  timeout: 10000,
  autoRetry: false,
});

try {
  const account = await client.api.v2010
    .accounts(sid)
    .fetch();

  console.log('PASS: Twilio authentication');
  console.log('Account type:', account.type);
  console.log('Account status:', account.status);

  const numbers = await client.incomingPhoneNumbers.list({
    limit: 20,
  });

  console.log('Assigned numbers:', numbers.length);

  for (const number of numbers) {
    console.log({
      phoneNumber: number.phoneNumber,
      voice: number.capabilities.voice,
      sms: number.capabilities.sms,
    });
  }

  const owned = numbers.some(
    number => number.phoneNumber === phone
  );

  console.log('Configured number owned:', owned);

  if (!owned) {
    console.log('NOTE: Number may be a shared trial number.');
  }

  console.log('SUCCESS: Twilio authentication verified.');
} catch (error) {
  console.error('FAIL: Twilio connection');
  console.error('HTTP status:', error.status ?? 'unknown');
  console.error('Error code:', error.code ?? 'unknown');
  process.exit(1);
}
