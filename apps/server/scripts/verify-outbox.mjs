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

  console.log('\nSTERILE OS / NOTIFICATION OUTBOX\n');

  const distribution = await client.query(`
    SELECT
      status,
      last_error_code,
      COUNT(*)::integer AS records
    FROM sterile.outbox_events
    GROUP BY status, last_error_code
    ORDER BY status, last_error_code
  `);

  console.log('QUEUE DISTRIBUTION');
  console.table(distribution.rows);

  const result = await client.query(`
    SELECT

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
      ) AS total_events,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE status = 'pending'
      ) AS pending_events,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE last_error_code = 'REQUEST_CLOSED'
      ) AS suppressed_events,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE status = 'delivered'
      ) AS delivered_events,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE status = 'delivered'
          AND transport = 'mock'
      ) AS mock_delivered_events,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE status = 'processing'
          AND locked_until > clock_timestamp()
      ) AS active_processing_leases,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE status = 'processing'
          AND locked_until <= clock_timestamp()
      ) AS expired_processing_leases,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE transport <> 'mock'
      ) AS non_mock_events,



      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events o
        LEFT JOIN sterile.staff_requests q
          ON q.id::text = o.payload ->> 'requestId'
        WHERE o.event_type = 'staff.review_requested'
          AND q.id IS NULL
      ) AS missing_staff_requests,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events o
        JOIN sterile.staff_requests q
          ON q.id::text = o.payload ->> 'requestId'
        JOIN sterile.audit_events a
          ON a.id = o.audit_event_id
        WHERE o.event_type = 'staff.review_requested'
          AND (
            a.action IS DISTINCT FROM 'dispatch'
            OR a.session_id IS DISTINCT FROM q.session_id
            OR a.revision IS DISTINCT FROM q.requested_revision
            OR o.payload ->> 'sessionId'
                IS DISTINCT FROM q.session_id::text
            OR o.payload ->> 'runId'
                IS DISTINCT FROM q.run_id::text
            OR o.payload ->> 'requestedRevision'
                IS DISTINCT FROM q.requested_revision::text
          )
      ) AS invalid_event_references,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events o
        JOIN sterile.staff_requests q
          ON q.id::text = o.payload ->> 'requestId'
        WHERE o.event_type = 'staff.review_requested'
          AND o.status IN ('pending', 'processing')
          AND q.status <> 'pending'
      ) AS outstanding_events_for_closed_requests,

      (
        SELECT COUNT(*)::integer
        FROM sterile.outbox_events
        WHERE event_type = 'staff.review_requested'
          AND (
            payload -> 'synthetic'
              IS DISTINCT FROM 'true'::jsonb
            OR payload -> 'schemaVersion'
              IS DISTINCT FROM '1'::jsonb
          )
      ) AS invalid_payloads,

      (
        SELECT COUNT(*)::integer
        FROM (
          SELECT payload ->> 'requestId'
          FROM sterile.outbox_events
          WHERE event_type = 'staff.review_requested'
          GROUP BY payload ->> 'requestId'
          HAVING COUNT(*) > 1
        ) duplicates
      ) AS duplicate_request_events
  `);

  const summary = result.rows[0];

  console.log('\nINTEGRITY SUMMARY');
  console.table(summary);

  const violations =
    summary.missing_staff_requests +
    summary.invalid_event_references +
    summary.outstanding_events_for_closed_requests +
    summary.invalid_payloads +
    summary.duplicate_request_events +
    summary.non_mock_events;

  if (violations !== 0) {
    throw new Error('Outbox integrity verification failed');
  }

  await client.query('COMMIT');

  console.log('\nSUCCESS: Outbox integrity verified.');

  console.log('Inspection only. No notifications sent.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});

  console.error({
    name: error.name,
    code: error.code ?? 'OUTBOX_INTEGRITY_ERROR',
  });

  process.exitCode = 1;
} finally {
  await client.end();
}
