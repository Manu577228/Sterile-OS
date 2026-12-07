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

  console.log('\nSTERILE OS / IMPLANT LEDGER INTEGRITY\n');

  const distribution = await client.query(`
    SELECT
      status,
      COUNT(*)::integer AS records
    FROM sterile.implant_records
    GROUP BY status
    ORDER BY status
  `);

  console.log('IMPLANT STATUS DISTRIBUTION');
  console.table(distribution.rows);

  const integrity = await client.query(`
    SELECT

      (
        SELECT COUNT(*)::integer
        FROM sterile.implant_records
      ) AS total_implant_versions,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_sessions s
        WHERE s.state -> 'draft' <> 'null'::jsonb
      ) AS sessions_with_draft,

      (
        SELECT COUNT(*)::integer
        FROM sterile.implant_records i
        JOIN sterile.simulation_runs r
          ON r.id = i.run_id
         AND r.session_id = i.session_id
        WHERE r.end_revision IS NULL
          AND i.status NOT IN (
              'superseded',
              'abandoned'
          )
      ) AS active_implants,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_sessions s
        WHERE s.state -> 'draft' <> 'null'::jsonb
          AND NOT EXISTS (
            SELECT 1
            FROM sterile.implant_records i
            JOIN sterile.simulation_runs r
              ON r.id = i.run_id
             AND r.session_id = i.session_id
            WHERE i.session_id = s.id
              AND r.end_revision IS NULL
              AND i.version =
                (s.state -> 'draft' ->> 'version')::integer
              AND i.size =
                (s.state -> 'draft' ->> 'size')::integer
              AND i.lot =
                s.state -> 'draft' ->> 'lot'
              AND i.status =
                s.state -> 'draft' ->> 'status'
          )
      ) AS snapshot_mismatches,

      (
        SELECT COUNT(*)::integer
        FROM sterile.implant_records i
        JOIN sterile.simulation_runs r
          ON r.id = i.run_id
         AND r.session_id = i.session_id
        WHERE r.end_revision IS NOT NULL
          AND i.status IN (
              'draft',
              'pending_confirmation',
              'review_required'
          )
      ) AS unfinished_closed_run_implants
  `);

  const summary = integrity.rows[0];

  console.log('\nINTEGRITY SUMMARY');
  console.table(summary);

  const recent = await client.query(`
    SELECT
      left(session_id::text, 8) AS session,
      version,
      size,
      lot,
      status,
      created_revision
    FROM sterile.implant_records
    ORDER BY created_at DESC
    LIMIT 20
  `);

  console.log('\nRECENT IMPLANT VERSIONS');
  console.table(recent.rows);

  if (
    summary.snapshot_mismatches !== 0 ||
    summary.unfinished_closed_run_implants !== 0 ||
    summary.active_implants !== summary.sessions_with_draft
  ) {
    throw new Error('Implant ledger integrity verification failed');
  }

  await client.query('COMMIT');

  console.log('\nSUCCESS: Implant ledger integrity verified.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});

  console.error({
    name: error.name,
    code: error.code ?? 'IMPLANT_INTEGRITY_ERROR',
  });

  process.exitCode = 1;
} finally {
  await client.end();
}
