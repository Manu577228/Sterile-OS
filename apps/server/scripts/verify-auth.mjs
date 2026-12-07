import dotenv from 'dotenv';
import pg from 'pg';
import { fileURLToPath } from 'node:url';

dotenv.config({
  path: fileURLToPath(new URL('../../../.env', import.meta.url)),
  quiet: true,
});

const connectionString = process.env.DATABASE_DIRECT_URL;

if (!connectionString || new URL(connectionString).searchParams.get('sslmode') !== 'verify-full') {
  throw new Error('Secure database configuration required');
}

const client = new pg.Client({
  connectionString,
  connectionTimeoutMillis: 15000,
});

try {
  await client.connect();

  await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');

  console.log('\nSTERILE OS / AUTHENTICATION INTEGRITY\n');

  const expected = [
    'public.user',
    'public.session',
    'public.account',
    'public.verification',
    'sterile.workspace_memberships',
  ];

  const tables = await client.query(`
    SELECT
      table_schema || '.' || table_name AS name
    FROM information_schema.tables
    WHERE
      (
        table_schema = 'public'
        AND table_name IN (
          'user',
          'session',
          'account',
          'verification'
        )
      )
      OR
      (
        table_schema = 'sterile'
        AND table_name = 'workspace_memberships'
      )
    ORDER BY name
  `);

  const found = new Set(tables.rows.map((row) => row.name));

  const inventory = expected.map((name) => ({
    table: name,
    status: found.has(name) ? 'PRESENT' : 'MISSING',
  }));

  console.log('AUTHENTICATION TABLE INVENTORY');
  console.table(inventory);

  if (expected.some((name) => !found.has(name))) {
    throw new Error('Required authentication tables missing');
  }

  const constraints = await client.query(`
    SELECT
      conname AS constraint_name,
      pg_get_constraintdef(oid) AS definition
    FROM pg_constraint
    WHERE conrelid =
      'sterile.workspace_memberships'::regclass
    ORDER BY conname
  `);

  console.log('\nMEMBERSHIP CONSTRAINTS');
  console.table(constraints.rows);

  const requiredConstraints = [
    'workspace_membership_role_valid',
    'workspace_membership_unique',
    'workspace_membership_revocation_consistent',
  ];

  const actualConstraints = new Set(constraints.rows.map((row) => row.constraint_name));

  if (requiredConstraints.some((name) => !actualConstraints.has(name))) {
    throw new Error('Required membership constraints missing');
  }

  const result = await client.query(`
    SELECT
      (
        SELECT COUNT(*)::integer
        FROM public."user"
      ) AS registered_users,

      (
        SELECT COUNT(*)::integer
        FROM public."session"
        WHERE "expiresAt" > NOW()
      ) AS active_auth_sessions,

      (
        SELECT COUNT(*)::integer
        FROM public."account"
      ) AS credential_accounts,

      (
        SELECT COUNT(*)::integer
        FROM sterile.workspace_memberships
      ) AS total_memberships,

      (
        SELECT COUNT(*)::integer
        FROM sterile.workspace_memberships
        WHERE active = TRUE
      ) AS active_memberships,

      (
        SELECT COUNT(*)::integer
        FROM sterile.workspace_memberships
        WHERE active = FALSE
      ) AS revoked_memberships,

      (
        SELECT COUNT(*)::integer
        FROM sterile.workspace_memberships
        WHERE role NOT IN (
          'surgeon',
          'nurse',
          'admin',
          'observer'
        )
      ) AS invalid_roles,

      (
        SELECT COUNT(*)::integer
        FROM sterile.workspace_memberships m
        LEFT JOIN public."user" u
          ON u.id = m.user_id
        LEFT JOIN sterile.simulation_sessions s
          ON s.id = m.session_id
        WHERE u.id IS NULL
           OR s.id IS NULL
      ) AS orphaned_memberships
  `);

  const summary = result.rows[0];

  console.log('\nAUTHENTICATION SUMMARY');
  console.table(summary);

  const migrations = await client.query(`
    SELECT filename, applied_at
    FROM sterile.schema_migrations
    WHERE filename IN (
      '008_authentication.sql',
      '009_workspace_membership.sql'
    )
    ORDER BY filename
  `);

  console.log('\nAUTHENTICATION MIGRATIONS');
  console.table(migrations.rows);

  if (
    migrations.rows.length !== 2 ||
    summary.invalid_roles !== 0 ||
    summary.orphaned_memberships !== 0
  ) {
    throw new Error('Authentication integrity verification failed');
  }

  await client.query('COMMIT');

  console.log('\nSUCCESS: Authentication schema integrity verified.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});

  console.error({
    name: error.name,
    code: error.code ?? 'AUTH_INTEGRITY_ERROR',
  });

  process.exitCode = 1;
} finally {
  await client.end();
}
