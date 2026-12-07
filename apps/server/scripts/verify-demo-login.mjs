import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';

const credentials = JSON.parse(
  readFileSync(new URL('../../../.sterile-demo-credentials.json', import.meta.url), 'utf8'),
);

const baseURL = 'http://127.0.0.1:4000';

const origin = 'http://localhost:5173';

const results = [];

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

  assert.equal(login.status, 200, `${identity.role}: Login failed`);

  const cookies = login.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ');

  assert.ok(cookies, 'Authentication cookie missing');

  const me = await fetch(`${baseURL}/api/me`, {
    headers: {
      Cookie: cookies,
      Origin: origin,
    },
  });

  assert.equal(me.status, 200);

  const profile = await me.json();

  assert.equal(profile.user.email, identity.email);

  const logout = await fetch(`${baseURL}/api/auth/sign-out`, {
    method: 'POST',
    headers: {
      Cookie: cookies,
      Origin: origin,
      'Content-Type': 'application/json',
    },
    body: '{}',
  });

  assert.equal(logout.status, 200);

  const revoked = await fetch(`${baseURL}/api/me`, {
    headers: {
      Cookie: cookies,
      Origin: origin,
    },
  });

  assert.equal(revoked.status, 401);

  results.push({
    role: identity.role,
    login: 'PASS',
    identity: 'PASS',
    logout: 'PASS',
    revocation: 'PASS',
  });
}

console.log('\nSTERILE OS / AUTHENTICATION VERIFICATION\n');

console.table(results);

console.log('SUCCESS: All demonstration identities verified.');
