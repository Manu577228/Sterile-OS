// Pure helpers and dependency-injected worker; no real network needed for tests.
export const SMS_BODY = 'STERILE OS simulation: A staff review is requested. Sign in to your Sterile OS dashboard to review and acknowledge. No patient data.';
export const smsSidPattern = /^SM[0-9a-fA-F]{32}$/;
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const e164 = /^\+[1-9][0-9]{7,14}$/;
const states = new Set(['accepted','queued','sending','sent','delivered','undelivered','failed']);
export function normalizeSmsState(state) {
  return typeof state === 'string' && states.has(state) ? state : null;
}
export function readSmsConfig(env) {
  if (env.ENABLE_TWILIO_SMS !== 'true') return null;
  const sessionId = env.TWILIO_SMS_DEMO_SESSION_ID?.trim();
  const from = env.TWILIO_SMS_FROM?.trim();
  const to = env.TWILIO_SMS_DEMO_RECIPIENT?.trim();
  const since = env.TWILIO_SMS_START_AT?.trim();
  const origin = new URL(env.TWILIO_PUBLIC_URL ?? '');
  if (env.TWILIO_SMS_RECIPIENT_CONSENT !== 'true' || !uuidPattern.test(sessionId ?? '') ||
      !e164.test(from ?? '') || !e164.test(to ?? '') || from === to ||
      !since || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(since) ||
      !Number.isFinite(Date.parse(since)) || origin.protocol !== 'https:' ||
      origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) {
    throw new Error('Invalid opt-in SMS demo configuration');
  }
  const accountSid = env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = env.TWILIO_AUTH_TOKEN?.trim();
  if (!/^AC[0-9a-fA-F]{32}$/.test(accountSid ?? '') || !authToken) throw new Error('Missing SMS credentials');
  return { sessionId, from, to, since, origin:origin.origin, accountSid, authToken };
}
export async function runSmsOnce({ repository, send, config }) {
  await repository.expire(config.sessionId);
  const job = await repository.claim(config);
  if (!job) return 'idle';
  // Recheck at the external side-effect boundary. An in-flight provider request cannot be recalled.
  if (!await repository.isOpen(job)) {
    await repository.markUncertain(job.id, 'suppressed');
    return 'suppressed';
  }
  let result;
  try {
    result = await send({
      from: config.from, to: config.to, body: SMS_BODY,
      statusCallback: config.origin + '/twilio/sms/status/' + job.id,
    });
    if (!smsSidPattern.test(result?.sid ?? '')) throw new Error('Invalid SMS receipt');
  } catch {
    // An API timeout may mean Twilio accepted the request. Never automatically resend.
    await repository.markUncertain(job.id, 'unknown');
    return 'unknown';
  }
  await repository.record(job.id, result.sid, normalizeSmsState(result.status) ?? 'accepted');
  return 'submitted';
}
