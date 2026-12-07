import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const credentials = JSON.parse(
  readFileSync(new URL('../../../.sterile-demo-credentials.json', import.meta.url), 'utf8'),
);

const base = 'http://127.0.0.1:4000';
const origin = 'http://localhost:5173';
const id = credentials.workspaceId;
const path = `/api/workspaces/${id}`;

const results = [];

async function withIdentity(role, callback) {
  const identity = credentials.identities.find((item) => item.role === role);

  const login = await fetch(`${base}/api/auth/sign-in/email`, {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: identity.email,
      password: identity.password,
    }),
  });

  assert.equal(login.status, 200);

  const cookie = login.headers
    .getSetCookie()
    .map((item) => item.split(';')[0])
    .join('; ');

  assert.ok(cookie);

  const headers = {
    Cookie: cookie,
    Origin: origin,
    'Content-Type': 'application/json',
  };

  try {
    await callback(headers);
  } finally {
    const logout = await fetch(`${base}/api/auth/sign-out`, {
      method: 'POST',
      headers,
      body: '{}',
    });

    assert.equal(logout.status, 200);
  }
}

async function read(headers) {
  const response = await fetch(`${base}${path}`, { headers });

  assert.equal(response.status, 200);
  return response.json();
}

async function command(headers, type, revision, expected, key = randomUUID()) {
  const response = await fetch(`${base}${path}/commands`, {
    method: 'POST',
    headers: {
      ...headers,
      'Idempotency-Key': key,
    },
    body: JSON.stringify({
      type,
      expectedVersion: revision,
    }),
  });

  assert.equal(response.status, expected, `${type}: expected ${expected}, got ${response.status}`);

  return response;
}

for (const role of ['surgeon', 'nurse', 'admin', 'observer']) {
  await withIdentity(role, async (headers) => {
    const before = await read(headers);

    const allowed = {
      surgeon: ['capture', 'correct', 'verify', 'confirm', 'dispatch'],
      nurse: ['acknowledge'],
      admin: ['reset'],
      observer: [],
    }[role];

    let denied = 0;

    for (const type of [
      'capture',
      'correct',
      'verify',
      'confirm',
      'dispatch',
      'acknowledge',
      'reset',
    ]) {
      if (allowed.includes(type)) continue;

      await command(headers, type, before.revision, 403);

      denied++;
    }

    const after = await read(headers);

    assert.deepEqual(after, before);

    results.push({
      role,
      deniedCommands: denied,
      stateUnchanged: 'PASS',
    });
  });
}

console.table(results);

console.log('SUCCESS: Unauthorized mutations rejected.');

let revision;

await withIdentity('admin', async (headers) => {
  const before = await read(headers);

  const response = await command(headers, 'reset', before.revision, 200);

  revision = (await response.json()).revision;

  assert.equal(revision, before.revision + 1);

  console.log('PASS: Administrator reset');
});

await withIdentity('surgeon', async (headers) => {
  for (const type of ['capture', 'correct', 'verify', 'dispatch']) {
    const expectedRevision = revision;
    const key = randomUUID();

    const response = await command(headers, type, expectedRevision, 200, key);

    const state = await response.json();

    assert.equal(state.revision, expectedRevision + 1);

    revision = state.revision;

    const replay = await command(headers, type, expectedRevision, 200, key);

    assert.equal(replay.headers.get('Idempotency-Replayed'), 'true');

    assert.deepEqual(await replay.json(), state);

    assert.equal((await read(headers)).revision, revision);

    console.log(`PASS: Surgeon ${type} + idempotency`);
  }
});

await withIdentity('nurse', async (headers) => {
  const response = await command(headers, 'acknowledge', revision, 200);

  const state = await response.json();

  assert.equal(state.revision, revision + 1);
  assert.equal(state.acknowledged, 1);

  assert.equal(state.draft.status, 'review_required');

  revision = state.revision;

  console.log('PASS: Nurse acknowledgement');
  console.log('PASS: Implant remains review required');
});

await withIdentity('observer', async (headers) => {
  const state = await read(headers);

  assert.equal(state.revision, revision);
  assert.equal(state.requests, 1);
  assert.equal(state.acknowledged, 1);

  console.log('PASS: Observer sees committed state');
});

console.log('SUCCESS: Authenticated transaction workflow verified.');
