import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const credentials = JSON.parse(
  readFileSync(new URL('../../../.sterile-demo-credentials.json', import.meta.url), 'utf8'),
);

const base = 'http://127.0.0.1:4000';
const origin = 'http://localhost:5173';

const workspaceId = credentials.workspaceId;
const workspace = `/api/workspaces/${workspaceId}`;

async function request(path, body, cookie) {
  return fetch(`${base}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(20000),
  });
}

async function login(role) {
  const identity = credentials.identities.find((item) => item.role === role);

  const response = await request('/api/auth/sign-in/email', {
    email: identity.email,
    password: identity.password,
    rememberMe: false,
  });

  assert.equal(response.status, 200);

  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ');

  assert.ok(cookie);

  return cookie;
}

async function interpret(cookie, utterance, id = workspaceId) {
  return request(`/api/workspaces/${id}/ai/interpret`, { utterance }, cookie);
}

async function readState(cookie) {
  const response = await request(workspace, undefined, cookie);

  assert.equal(response.status, 200);

  return response.json();
}

const cookies = [];

try {
  const anonymous = await interpret(undefined, 'Verify implant');

  assert.equal(anonymous.status, 401);
  console.log('PASS: Anonymous AI access rejected');

  const surgeon = await login('surgeon');
  cookies.push(surgeon);

  const nurse = await login('nurse');
  cookies.push(nurse);

  const observer = await login('observer');
  cookies.push(observer);

  const before = await readState(surgeon);

  const forbidden = await interpret(surgeon, 'Verify implant', randomUUID());

  assert.equal(forbidden.status, 403);
  console.log('PASS: Unassigned workspace rejected');

  const invalid = await interpret(surgeon, '');

  assert.equal(invalid.status, 400);
  console.log('PASS: Empty utterance rejected');

  const cases = [
    {
      cookie: surgeon,
      utterance: 'Capture size four, lot 8842-A.',
      status: 'proposal',
      command: 'capture',
    },
    {
      cookie: surgeon,
      utterance: 'Correction, size five, lot 8849-B.',
      status: 'proposal',
      command: 'correct',
    },
    {
      cookie: surgeon,
      utterance: 'Capture size nine, lot UNKNOWN-99.',
      status: 'rejected',
      code: 'CATALOG_MISMATCH',
    },
    {
      cookie: nurse,
      utterance: 'Confirm implant documentation.',
      status: 'rejected',
      code: 'ROLE_FORBIDDEN',
    },
    {
      cookie: nurse,
      utterance: 'Acknowledge the staff request.',
      status: 'proposal',
      command: 'acknowledge',
    },
    {
      cookie: observer,
      utterance: 'What is the current implant status?',
      status: 'query',
    },
    {
      cookie: observer,
      utterance: 'Request the scrub nurse.',
      status: 'rejected',
      code: 'ROLE_FORBIDDEN',
    },
  ];

  for (const item of cases) {
    const response = await interpret(item.cookie, item.utterance);

    const result = await response.json();

    assert.equal(response.status, 200, JSON.stringify(result));

    assert.equal(result.executed, false);
    assert.equal(result.workspaceId, workspaceId);
    assert.equal(result.revision, before.revision);
    assert.equal(result.decision.status, item.status);

    if (item.command) {
      assert.equal(result.decision.command, item.command);

      assert.equal(result.decision.requiresHumanApproval, true);

      assert.equal(result.decision.expectedVersion, before.revision);
    }

    if (item.code) {
      assert.equal(result.decision.code, item.code);
    }

    console.log(`PASS: ${item.utterance} -> ${item.status} (${result.latencyMs}ms)`);
  }

  const after = await readState(surgeon);

  assert.deepEqual(after, before);

  console.log('PASS: Workspace state unchanged');
  console.log('SUCCESS: Authenticated AI API verified.');
} finally {
  for (const cookie of cookies) {
    try {
      const response = await request('/api/auth/sign-out', {}, cookie);

      if (!response.ok) {
        console.warn('Session cleanup failed.');
        process.exitCode = 1;
      }
    } catch {
      console.warn('Session cleanup unavailable.');
      process.exitCode = 1;
    }
  }
}
