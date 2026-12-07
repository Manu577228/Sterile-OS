import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const credentials = JSON.parse(
  readFileSync(new URL('../../../.sterile-demo-credentials.json', import.meta.url), 'utf8'),
);

const baseURL = 'http://127.0.0.1:4000';

const origin = 'http://localhost:5173';

const workspaceId = credentials.workspaceId;

const results = [];

const protectedPaths = [
  '/api/workspaces',
  `/api/workspaces/${workspaceId}`,
  `/api/workspaces/${workspaceId}/access`,
  `/api/workspaces/${workspaceId}/ledger`,
];

for (const path of protectedPaths) {
  const response = await fetch(`${baseURL}${path}`);

  assert.equal(response.status, 401, `Anonymous access was not rejected: ${path}`);
}

console.log('PASS: All anonymous workspace reads rejected.');

for (const identity of credentials.identities) {
  const login = await fetch(`${baseURL}/api/auth/sign-in/email`, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
    },

    body: JSON.stringify({
      email: identity.email,
      password: identity.password,
    }),
  });

  assert.equal(login.status, 200);

  const cookies = login.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ');

  assert.ok(cookies);

  const headers = {
    Cookie: cookies,
    Origin: origin,
  };

  async function get(path, expected = 200) {
    const response = await fetch(`${baseURL}${path}`, { headers });

    assert.equal(response.status, expected, `${identity.role}: ${path}`);

    return response.json();
  }

  try {
    const listing = await get('/api/workspaces');

    assert.equal(listing.workspaces.length, 1);

    assert.equal(listing.workspaces[0].id, workspaceId);

    assert.equal(listing.workspaces[0].role, identity.role);

    const access = await get(`/api/workspaces/${workspaceId}/access`);

    assert.equal(access.role, identity.role);

    assert.equal(access.workspaceId, workspaceId);

    const state = await get(`/api/workspaces/${workspaceId}`);

    assert.ok(Number.isSafeInteger(state.revision));

    const ledger = await get(`/api/workspaces/${workspaceId}/ledger`);

    assert.equal(ledger.sessionId, workspaceId);

    const otherWorkspace = randomUUID();

    for (const suffix of ['', '/access', '/ledger']) {
      await get(`/api/workspaces/${otherWorkspace}${suffix}`, 403);
    }

    results.push({
      role: identity.role,
      listing: 'PASS',
      assignedRole: 'PASS',
      state: 'PASS',
      ledger: 'PASS',
      unauthorizedWorkspace: 'PASS',
    });
  } finally {
    const logout = await fetch(`${baseURL}/api/auth/sign-out`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: '{}',
    });

    assert.equal(logout.status, 200);

    const revoked = await fetch(`${baseURL}/api/workspaces`, { headers });

    assert.equal(revoked.status, 401);
  }
}

console.log('\nSTERILE OS / WORKSPACE ACCESS VERIFICATION\n');

console.table(results);

console.log('SUCCESS: Authenticated workspace access verified.');
