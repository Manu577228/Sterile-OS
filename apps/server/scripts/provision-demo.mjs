import dotenv from 'dotenv';
import pg from 'pg';

import { randomUUID, randomBytes } from 'node:crypto';

import { existsSync, writeFileSync } from 'node:fs';

import { fileURLToPath } from 'node:url';

import { betterAuth } from 'better-auth';

import { initial } from '@sterile/core';

dotenv.config({
  path: fileURLToPath(new URL('../../../.env', import.meta.url)),
  quiet: true,
});

if (process.env.NODE_ENV === 'production' || process.env.ENABLE_DEMO_PROVISIONING !== 'true') {
  throw new Error('Explicit local provisioning authorization required');
}

const connectionString = process.env.DATABASE_DIRECT_URL;

const secret = process.env.BETTER_AUTH_SECRET;

if (
  !connectionString ||
  !secret ||
  secret.length < 32 ||
  new URL(connectionString).searchParams.get('sslmode') !== 'verify-full'
) {
  throw new Error('Secure authentication configuration required');
}

const credentialFile = fileURLToPath(
  new URL('../../../.sterile-demo-credentials.json', import.meta.url),
);

if (existsSync(credentialFile)) {
  throw new Error('Credentials already exist. Provisioning stopped.');
}

const pool = new pg.Pool({
  connectionString,
  max: 2,
  connectionTimeoutMillis: 15000,
});

const identities = [
  {
    name: 'Synthetic Surgeon',
    role: 'surgeon',
  },
  {
    name: 'Synthetic Nurse',
    role: 'nurse',
  },
  {
    name: 'Workspace Administrator',
    role: 'admin',
  },
  {
    name: 'Demonstration Observer',
    role: 'observer',
  },
].map((identity) => ({
  ...identity,
  email: `${identity.role}@sterile.example`,
  password: randomBytes(24).toString('base64url'),
}));

const workspaceId = randomUUID();

const createdUsers = [];

let membershipCommitted = false;

try {
  const existing = await pool.query(
    `
    SELECT COUNT(*)::integer AS count
    FROM public."user"
    WHERE email = ANY($1::text[])
  `,
    [identities.map((identity) => identity.email)],
  );

  if (existing.rows[0].count !== 0) {
    throw new Error('Demonstration identities already exist');
  }

  // This auth instance is never mounted on HTTP.
  const provisioningAuth = betterAuth({
    appName: 'STERILE OS Provisioning',

    database: pool,

    secret,

    baseURL: 'http://localhost:5173',

    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      autoSignIn: false,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
  });

  // Preserve generated credentials before creating accounts.
  writeFileSync(
    credentialFile,
    JSON.stringify(
      {
        workspaceId,
        identities,
      },
      null,
      2,
    ) + '\n',
    {
      mode: 0o600,
      flag: 'wx',
    },
  );

  for (const identity of identities) {
    const result = await provisioningAuth.api.signUpEmail({
      body: {
        name: identity.name,
        email: identity.email,
        password: identity.password,
      },
    });

    if (!result?.user?.id) {
      throw new Error('Account provisioning failed');
    }

    createdUsers.push({
      id: result.user.id,
      name: identity.name,
      email: identity.email,
      role: identity.role,
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      `
      INSERT INTO sterile.simulation_sessions (
        id,
        revision,
        state
      )
      VALUES ($1, 0, $2::jsonb)
    `,
      [workspaceId, JSON.stringify(initial())],
    );

    await client.query(
      `
      INSERT INTO sterile.simulation_runs (
        session_id,
        start_revision
      )
      VALUES ($1, 0)
      ON CONFLICT DO NOTHING
    `,
      [workspaceId],
    );

    for (const user of createdUsers) {
      await client.query(
        `
        INSERT INTO sterile.workspace_memberships (
          session_id,
          user_id,
          role
        )
        VALUES ($1, $2, $3)
      `,
        [workspaceId, user.id, user.role],
      );
    }

    await client.query('COMMIT');

    membershipCommitted = true;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  console.log('\nSTERILE OS / DEMO PROVISIONING\n');

  console.log('Workspace:', workspaceId);

  console.table(
    createdUsers.map((user) => ({
      name: user.name,
      email: user.email,
      role: user.role,
    })),
  );

  console.log('Credentials saved in protected local file.');

  console.log('SUCCESS: Demonstration workspace provisioned.');
} catch (error) {
  console.error({
    name: error.name,
    code: error.code ?? 'PROVISIONING_FAILED',
    accountsCreated: createdUsers.length,
    membershipCommitted,
  });

  console.error('Inspect provisioning state before retrying.');

  process.exitCode = 1;
} finally {
  await pool.end();
}
