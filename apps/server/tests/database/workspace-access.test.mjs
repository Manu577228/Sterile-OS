import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

import { createDatabasePool } from '../../dist/database/pool.js';

import { PostgresSessionRepository } from '../../dist/repositories/postgres-session-repository.js';

import { WorkspaceAccess } from '../../dist/auth/workspace-access.js';

dotenv.config({
  path: fileURLToPath(new URL('../../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.RUN_DATABASE_TESTS !== 'true') {
  throw new Error('Database tests require explicit opt-in');
}

const pool = createDatabasePool();

const repository = new PostgresSessionRepository(pool);

const access = new WorkspaceAccess(pool);

const surgeon = {
  id: 'workspace-access-test',
  role: 'surgeon',
};

const testUsers = [];

after(async () => {
  try {
    for (const id of testUsers) {
      await pool.query(
        `
        DELETE FROM sterile.workspace_memberships
        WHERE user_id = $1
      `,
        [id],
      );

      await pool.query(
        `
        DELETE FROM public."user"
        WHERE id = $1
      `,
        [id],
      );
    }
  } finally {
    await pool.end();
  }
});

async function createUser() {
  const id = randomUUID();

  await pool.query(
    `
    INSERT INTO public."user" (
      id,
      name,
      email,
      "emailVerified"
    )
    VALUES ($1, $2, $3, TRUE)
  `,
    [id, 'Synthetic test identity', `${id}@example.invalid`],
  );

  testUsers.push(id);

  return id;
}

async function createWorkspace() {
  const id = randomUUID();

  await repository.execute(
    id,
    {
      type: 'capture',
      expectedVersion: 0,
    },
    surgeon,
    randomUUID(),
  );

  return id;
}

async function assign(sessionId, userId, role) {
  await pool.query(
    `
    INSERT INTO sterile.workspace_memberships (
      session_id,
      user_id,
      role
    )
    VALUES ($1, $2, $3)
  `,
    [sessionId, userId, role],
  );
}

test('unassigned user has no workspace access', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  assert.equal(await access.resolveActor(sessionId, userId), null);
});

test('surgeon membership resolves trusted actor', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  await assign(sessionId, userId, 'surgeon');

  assert.deepEqual(await access.resolveActor(sessionId, userId), {
    id: userId,
    role: 'surgeon',
  });
});

test('nurse receives only assigned nurse role', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  await assign(sessionId, userId, 'nurse');

  const actor = await access.resolveActor(sessionId, userId);

  assert.equal(actor.role, 'nurse');
});

test('membership cannot grant access to another workspace', async () => {
  const first = await createWorkspace();
  const second = await createWorkspace();
  const userId = await createUser();

  await assign(first, userId, 'surgeon');

  assert.ok(await access.resolveActor(first, userId));

  assert.equal(await access.resolveActor(second, userId), null);
});

test('user can hold different roles across workspaces', async () => {
  const first = await createWorkspace();
  const second = await createWorkspace();
  const userId = await createUser();

  await assign(first, userId, 'surgeon');
  await assign(second, userId, 'observer');

  assert.equal((await access.resolveActor(first, userId)).role, 'surgeon');

  assert.equal((await access.resolveActor(second, userId)).role, 'observer');
});

test('revoked membership cannot resolve actor', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  await assign(sessionId, userId, 'surgeon');

  await pool.query(
    `
    UPDATE sterile.workspace_memberships
    SET
      active = FALSE,
      revoked_at = NOW(),
      updated_at = NOW()
    WHERE session_id = $1
      AND user_id = $2
  `,
    [sessionId, userId],
  );

  assert.equal(await access.resolveActor(sessionId, userId), null);
});

test('duplicate membership is rejected', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  await assign(sessionId, userId, 'nurse');

  await assert.rejects(() => assign(sessionId, userId, 'surgeon'), { code: '23505' });
});

test('unsupported role is rejected by database', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  await assert.rejects(() => assign(sessionId, userId, 'superuser'), { code: '23514' });
});

test('AI agent cannot acquire human workspace membership', async () => {
  const sessionId = await createWorkspace();
  const userId = await createUser();

  await assert.rejects(() => assign(sessionId, userId, 'agent'), { code: '23514' });
});

test('membership requires an existing authentication identity', async () => {
  const sessionId = await createWorkspace();

  await assert.rejects(() => assign(sessionId, randomUUID(), 'surgeon'), { code: '23503' });
});

test('membership requires an existing simulation workspace', async () => {
  const userId = await createUser();

  await assert.rejects(() => assign(randomUUID(), userId, 'surgeon'), { code: '23503' });
});

test('blank authentication identity is denied', async () => {
  const sessionId = await createWorkspace();

  assert.equal(await access.resolveActor(sessionId, ' '), null);
});

test('new simulation requires admin and preserves source and active roles', async () => {
  const source = await createWorkspace();
  const admin = await createUser();
  const surgeonId = await createUser();
  const revoked = await createUser();
  await assign(source, admin, 'admin');
  await assign(source, surgeonId, 'surgeon');
  await assign(source, revoked, 'observer');
  await pool.query("UPDATE sterile.workspace_memberships SET active = FALSE, revoked_at = NOW() WHERE session_id = $1 AND user_id = $2", [source, revoked]);
  const original = await repository.get(source);
  assert.equal(await access.createSimulation(source, surgeonId), null);
  // Age the test fixture's membership beyond the creation rate limit.
  await pool.query("UPDATE sterile.workspace_memberships SET created_at = NOW() - INTERVAL '1 minute' WHERE session_id = $1 AND user_id = $2", [source, admin]);
  const fresh = await access.createSimulation(source, admin);
  assert.ok(fresh && fresh !== source);
  const state = await repository.get(fresh);
  assert.equal(state.revision, 0);
  assert.equal(state.draft == null, true);
  assert.deepEqual(await repository.get(source), original);
  assert.equal((await access.getMembership(fresh, admin)).role, 'admin');
  assert.equal((await access.getMembership(fresh, surgeonId)).role, 'surgeon');
  assert.equal(await access.getMembership(fresh, revoked), null);
  await assert.rejects(() => access.createSimulation(source, admin), /SIMULATION_RATE_LIMITED/);
});
