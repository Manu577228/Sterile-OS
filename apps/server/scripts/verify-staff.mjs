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

  console.log('\nSTERILE OS / STAFF REQUEST INTEGRITY\n');

  const distribution = await client.query(`
    SELECT
      status,
      COUNT(*)::integer AS records
    FROM sterile.staff_requests
    GROUP BY status
    ORDER BY status
  `);

  console.log('STAFF REQUEST DISTRIBUTION');
  console.table(distribution.rows);

  const result = await client.query(`
    WITH current_runs AS (
      SELECT
        s.id,
        s.state,
        r.id AS run_id
      FROM sterile.simulation_sessions s
      JOIN sterile.simulation_runs r
        ON r.session_id = s.id
       AND r.end_revision IS NULL
    ),
    projection AS (
      SELECT
        c.id,
        c.state,
        COUNT(q.id) AS requests,
        COUNT(q.id) FILTER (
          WHERE q.status = 'acknowledged'
        ) AS acknowledged
      FROM current_runs c
      LEFT JOIN sterile.staff_requests q
        ON q.session_id = c.id
       AND q.run_id = c.run_id
      GROUP BY c.id, c.state
    )
    SELECT
      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests
      ) AS total_requests,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests
        WHERE status = 'pending'
      ) AS pending_requests,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests
        WHERE status = 'acknowledged'
      ) AS acknowledged_requests,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests
        WHERE status = 'cancelled'
      ) AS cancelled_requests,

      (
        SELECT COUNT(*)::integer
        FROM projection
        WHERE requests IS DISTINCT FROM
          (state ->> 'requests')::bigint
        OR acknowledged IS DISTINCT FROM
          (state ->> 'acknowledged')::bigint
      ) AS snapshot_mismatches,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests q
        JOIN sterile.simulation_runs r
          ON r.id = q.run_id
         AND r.session_id = q.session_id
        WHERE r.end_revision IS NOT NULL
          AND q.status = 'pending'
      ) AS pending_requests_in_closed_runs,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests q
        JOIN sterile.audit_events a
          ON a.session_id = q.session_id
         AND a.revision = q.requested_revision
        WHERE a.action <> 'dispatch'
           OR a.actor_id <> q.requested_by
      ) AS invalid_dispatch_attribution,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests q
        JOIN sterile.audit_events a
          ON a.session_id = q.session_id
         AND a.revision = q.acknowledged_revision
        WHERE a.action <> 'acknowledge'
           OR a.actor_id <> q.acknowledged_by
      ) AS invalid_acknowledgement_attribution,

      (
        SELECT COUNT(*)::integer
        FROM sterile.staff_requests q
        JOIN sterile.audit_events a
          ON a.session_id = q.session_id
         AND a.revision = q.cancelled_revision
        WHERE a.action <> 'reset'
      ) AS invalid_cancellation_attribution
  `);

  const summary = result.rows[0];

  console.log('\nINTEGRITY SUMMARY');
  console.table(summary);

  const recent = await client.query(`
    SELECT
      left(session_id::text, 8) AS session,
      left(id::text, 8) AS request,
      status,
      requested_revision,
      acknowledged_revision,
      cancelled_revision
    FROM sterile.staff_requests
    ORDER BY requested_at DESC
    LIMIT 20
  `);

  console.log('\nRECENT STAFF REQUESTS');
  console.table(recent.rows);

  if (
    summary.snapshot_mismatches !== 0 ||
    summary.pending_requests_in_closed_runs !== 0 ||
    summary.invalid_dispatch_attribution !== 0 ||
    summary.invalid_acknowledgement_attribution !== 0 ||
    summary.invalid_cancellation_attribution !== 0
  ) {
    throw new Error('Staff request integrity verification failed');
  }

  await client.query('COMMIT');

  console.log('\nSUCCESS: Staff request integrity verified.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});

  console.error({
    name: error.name,
    code: error.code ?? 'STAFF_INTEGRITY_ERROR',
  });

  process.exitCode = 1;
} finally {
  await client.end();
}
