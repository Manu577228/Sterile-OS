import dotenv from 'dotenv';
import pg from 'pg';

import {
  fileURLToPath,
} from 'node:url';

dotenv.config({
  path: fileURLToPath(
    new URL('../../../.env', import.meta.url),
  ),
  quiet: true,
});

const connectionString =
  process.env.DATABASE_DIRECT_URL;

if (
  !connectionString ||
  new URL(connectionString)
    .searchParams.get('sslmode') !== 'verify-full'
) {
  throw new Error(
    'Secure direct database configuration required',
  );
}

const client = new pg.Client({
  connectionString,
  connectionTimeoutMillis: 15000,
});

const expectedTables = [
  'simulation_sessions',
  'implant_records',
  'staff_requests',
  'audit_events',
  'idempotency_keys',
  'outbox_events',
  'schema_migrations',
];

try {
  await client.connect();

  console.log(
    '\nSTERILE OS / SCHEMA VERIFICATION\n',
  );

  const tables = await client.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'sterile'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `);

  const names = new Set(
    tables.rows.map((row) => row.table_name),
  );

  for (const table of expectedTables) {
    if (!names.has(table)) {
      throw new Error(
        `Missing required table: ${table}`,
      );
    }

    console.log(`PASS  ${table}`);
  }

  const constraints = await client.query(`
    SELECT
      constraint_type,
      COUNT(*)::integer AS count
    FROM information_schema.table_constraints
    WHERE table_schema = 'sterile'
    GROUP BY constraint_type
    ORDER BY constraint_type
  `);

  console.log('\nCONSTRAINTS');
  console.table(constraints.rows);

  const indexes = await client.query(`
    SELECT
      tablename,
      indexname
    FROM pg_indexes
    WHERE schemaname = 'sterile'
    ORDER BY tablename, indexname
  `);

  console.log('\nINDEXES');
  console.table(indexes.rows);

  const triggers = await client.query(`
    SELECT tgname
    FROM pg_trigger
    WHERE tgrelid = 'sterile.audit_events'::regclass
      AND NOT tgisinternal
      AND tgenabled IN ('O', 'A')
  `);

  const triggerNames = new Set(
    triggers.rows.map((row) => row.tgname),
  );

  for (const name of [
    'audit_events_immutable',
    'audit_events_no_truncate',
  ]) {
    if (!triggerNames.has(name)) {
      throw new Error(
        `Missing audit protection: ${name}`,
      );
    }

    console.log(`PASS  ${name}`);
  }

  const migrations = await client.query(`
    SELECT filename, applied_at
    FROM sterile.schema_migrations
    ORDER BY filename
  `);

  console.log('\nMIGRATION HISTORY');
  console.table(migrations.rows);

  console.log('\nSCHEMA SUMMARY');
  console.log({
    requiredTables: expectedTables.length,
    verifiedTables: expectedTables.length,
    indexes: indexes.rowCount,
    auditProtectionTriggers: triggerNames.size,
    migrationsApplied: migrations.rowCount,
  });

  console.log(
    '\nSUCCESS: Database schema objects verified.',
  );

} catch (error) {
  console.error('\nFAILED: Schema verification failed.');

  console.error({
    name: error.name,
    code: error.code ?? 'VERIFICATION_ERROR',
  });

  process.exitCode = 1;

} finally {
  await client.end();
}
