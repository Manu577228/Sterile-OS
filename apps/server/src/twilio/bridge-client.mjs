export async function redeemTelephoneCode(callSid, code) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    throw new Error('BRIDGE_NOT_CONFIGURED');
  }

  if (
    typeof callSid !== 'string' ||
    !/^CA[a-fA-F0-9]{32}$/.test(callSid) ||
    typeof code !== 'string' ||
    !/^\d{6}$/.test(code)
  ) {
    return false;
  }

  const response = await fetch(
    'http://127.0.0.1:4000/internal/twilio/redeem',
    {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(1500),
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Secret': secret
      },
      body: JSON.stringify({ callSid, code })
    }
  );

  if (response.status === 401) {
    return false;
  }

  if (!response.ok) {
    throw new Error('BRIDGE_UNAVAILABLE');
  }

  const result = await response.json();

  return result.paired === true;
}


export async function validateTelephoneCall(callSid) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret) ||
    typeof callSid !== 'string' ||
    !/^CA[a-fA-F0-9]{32}$/.test(callSid)
  ) {
    return false;
  }

  try {
    const response = await fetch(
      'http://127.0.0.1:4000/internal/twilio/validate',
      {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(1000),
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': secret
        },
        body: JSON.stringify({ callSid })
      }
    );

    if (!response.ok) return false;

    const result = await response.json();

    return result.paired === true;

  } catch {
    return false;
  }
}


export async function submitTelephoneProposal(callSid, intent) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    throw new Error('BRIDGE_NOT_CONFIGURED');
  }

  const response = await fetch(
    'http://127.0.0.1:4000/internal/twilio/proposal',
    {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(1500),
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Secret': secret
      },
      body: JSON.stringify({ callSid, intent })
    }
  );

  if (!response.ok) {
    throw new Error('PROPOSAL_BRIDGE_UNAVAILABLE');
  }

  const result = await response.json();

  if (
    typeof result.staged !== 'boolean' ||
    result.executed !== false
  ) {
    throw new Error('INVALID_BRIDGE_RESPONSE');
  }

  return result;
}
