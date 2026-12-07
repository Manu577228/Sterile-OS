import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { io } from 'socket.io-client';

const credentials = JSON.parse(readFileSync(
    new URL('../../../.sterile-demo-credentials.json', import.meta.url),
    'utf8',
  ));

const base = 'http://127.0.0.1:4000';
const origin = 'http://localhost:5173';

function connect(cookie) {
  return io(`${base}/workspace`, {
    autoConnect: false,
    reconnection: false,
    timeout: 10000,
    forceNew: true,
    transports: ['websocket'],
    extraHeaders: {
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
    },
  });
}

function handshake(socket) {
  return new Promise((resolve, reject) => {
    socket.once('connect', resolve);
    socket.once('connect_error', reject);
    socket.connect();
  });
}

function subscribe(socket, id) {
  return socket.timeout(15000).emitWithAck('workspace:subscribe', id);
}

const anonymous = connect();

try {
  await assert.rejects(handshake(anonymous), /UNAUTHENTICATED/);

  console.log('PASS: Anonymous socket rejected');
} finally {
  anonymous.disconnect();
}

for (const identity of credentials.identities) {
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
    .map((value) => value.split(';')[0])
    .join('; ');

  assert.ok(cookie);

  const socket = connect(cookie);

  try {
    await handshake(socket);

    const snapshot = await subscribe(socket, credentials.workspaceId);

    assert.equal(snapshot.ok, true);
    assert.equal(snapshot.role, identity.role);
    assert.equal(snapshot.sessionId, credentials.workspaceId);
    assert.ok(Number.isSafeInteger(snapshot.state.revision));

    const denied = await subscribe(socket, randomUUID());

    assert.equal(denied.ok, false);
    assert.equal(denied.code, 'FORBIDDEN');

    const invalid = await subscribe(socket, 'invalid');

    assert.equal(invalid.ok, false);
    assert.equal(invalid.code, 'INVALID_SESSION');

    console.log(`PASS: ${identity.role} authentication and isolation`);

    const logout = await fetch(`${base}/api/auth/sign-out`, {
      method: 'POST',
      headers: {
        Origin: origin,
        Cookie: cookie,
        'Content-Type': 'application/json',
      },
      body: '{}',
    });

    assert.equal(logout.status, 200);

    const revoked = await subscribe(socket, credentials.workspaceId);

    assert.equal(revoked.ok, false);
    assert.equal(revoked.code, 'UNAUTHENTICATED');

    console.log(`PASS: ${identity.role} session revocation`);
  } finally {
    socket.disconnect();
  }
}

console.log('SUCCESS: Workspace socket security verified.');
