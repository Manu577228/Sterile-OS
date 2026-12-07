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

  const result = await client.query(`
    SELECT
      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_sessions
      ) AS sessions,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_runs
      ) AS total_runs,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_runs
        WHERE end_revision IS NULL
      ) AS active_runs,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_runs
        WHERE end_revision IS NOT NULL
      ) AS closed_runs,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_sessions s
        WHERE NOT EXISTS (
          SELECT 1
          FROM sterile.simulation_runs r
          WHERE r.session_id = s.id
            AND r.end_revision IS NULL
        )
      ) AS sessions_without_active_run,

      (
        SELECT COUNT(*)::integer
        FROM sterile.audit_events a
        WHERE (
          SELECT COUNT(*)
          FROM sterile.simulation_runs r
          WHERE r.session_id = a.session_id
            AND a.revision >= r.start_revision
            AND (
              r.end_revision IS NULL
              OR a.revision < r.end_revision
            )
        ) <> 1
      ) AS unmapped_or_ambiguous_events,

      (
        SELECT COUNT(*)::integer
        FROM sterile.simulation_runs r
        JOIN sterile.simulation_sessions s
          ON s.id = r.session_id
        WHERE r.start_revision > s.revision
           OR r.end_revision > s.revision
      ) AS invalid_run_boundaries
  `);

  const summary = result.rows[0];

  console.log('\nSTERILE OS / SIMULATION RUN INTEGRITY\n');

  console.table(summary);

  if (
    summary.sessions !== summary.active_runs ||
    summary.sessions_without_active_run !== 0 ||
    summary.unmapped_or_ambiguous_events !== 0 ||
    summary.invalid_run_boundaries !== 0
  ) {
    throw new Error('Simulation run integrity check failed');
  }

  console.log('\nSUCCESS: Simulation run integrity verified.');
} catch (error) {
  console.error({
    name: error.name,
    code: error.code ?? 'RUN_INTEGRITY_ERROR',
  });

  process.exitCode = 1;
} finally {
  await client.end();
}
