import type pg from 'pg';

import { randomUUID } from 'node:crypto';

import { parseSessionId } from '../security/session-id.js';

export const MAX_ATTEMPTS = 5;
export const LEASE_SECONDS = 30;

export interface NotificationJob {
  id: string;
  requestId: string;
  sessionId: string;
  attempts: number;
  leaseToken: string;
  leaseOwner: string;
}

export type FailureCode = 'MOCK_TEMPORARY_FAILURE' | 'MOCK_PERMANENT_FAILURE';

export class OutboxRepository {
  constructor(private readonly pool: pg.Pool) {}

  async claim(sessionId: string, workerId: string): Promise<NotificationJob | null> {
    const id = parseSessionId(sessionId);

    if (typeof workerId !== 'string' || workerId.trim().length === 0 || workerId.length > 128) {
      throw new Error('Invalid worker identity');
    }

    const token = randomUUID();

    const result = await this.pool.query<NotificationJob>(
      `
      WITH candidate AS (
        SELECT o.id
        FROM sterile.outbox_events o
        JOIN sterile.staff_requests q
          ON q.id::text =
             o.payload ->> 'requestId'
        WHERE o.status = 'pending'
          AND o.transport = 'mock'
          AND o.event_type = 'staff.review_requested'
          AND o.payload ->> 'sessionId' = $1
          AND q.session_id = $1::uuid
          AND q.status = 'pending'
          AND o.available_at <= clock_timestamp()
          AND o.attempts < $4::integer
        ORDER BY o.available_at, o.created_at, o.id
        FOR UPDATE OF o SKIP LOCKED
        LIMIT 1
      )
      UPDATE sterile.outbox_events o
      SET
        status = 'processing',
        attempts = o.attempts + 1,
        lease_token = $2::uuid,
        lease_owner = $3,
        locked_until =
          clock_timestamp() +
          make_interval(secs => $5::integer),
        last_error_code = NULL
      FROM candidate c
      WHERE o.id = c.id
      RETURNING
        o.id,
        o.payload ->> 'requestId' AS "requestId",
        o.payload ->> 'sessionId' AS "sessionId",
        o.attempts,
        o.lease_token AS "leaseToken",
        o.lease_owner AS "leaseOwner"
      `,
      [id, token, workerId, MAX_ATTEMPTS, LEASE_SECONDS],
    );

    return result.rows[0] ?? null;
  }

  async completeMock(job: NotificationJob): Promise<boolean> {
    const receipt = `mock:${job.id}`;

    const result = await this.pool.query(
      `
      UPDATE sterile.outbox_events o
      SET
        status = CASE
          WHEN q.status = 'pending'
          THEN 'delivered'
          ELSE 'failed'
        END,

        delivered_at = CASE
          WHEN q.status = 'pending'
          THEN clock_timestamp()
          ELSE NULL
        END,

        provider_receipt = CASE
          WHEN q.status = 'pending'
          THEN $4
          ELSE NULL
        END,

        last_error_code = CASE
          WHEN q.status = 'pending'
          THEN NULL
          ELSE 'REQUEST_CLOSED'
        END,

        lease_token = NULL,
        lease_owner = NULL,
        locked_until = NULL

      FROM sterile.staff_requests q

      WHERE o.id = $1::uuid
        AND o.status = 'processing'
        AND o.transport = 'mock'
        AND o.lease_token = $2::uuid
        AND o.lease_owner = $3
        AND o.locked_until > clock_timestamp()
        AND q.id::text = o.payload ->> 'requestId'

      RETURNING o.status
      `,
      [job.id, job.leaseToken, job.leaseOwner, receipt],
    );

    return result.rows[0]?.status === 'delivered';
  }

  async fail(job: NotificationJob, code: FailureCode): Promise<boolean> {
    if (code !== 'MOCK_TEMPORARY_FAILURE' && code !== 'MOCK_PERMANENT_FAILURE') {
      throw new Error('Invalid failure code');
    }

    const result = await this.pool.query(
      `
      UPDATE sterile.outbox_events o
      SET
        status = CASE
          WHEN q.status <> 'pending'
            OR $4 = 'MOCK_PERMANENT_FAILURE'
            OR o.attempts >= $5::integer
          THEN 'failed'
          ELSE 'pending'
        END,

        available_at =
          clock_timestamp() +
          make_interval(
            secs => LEAST(
              60,
              power(
                2,
                GREATEST(o.attempts - 1, 0)
              )::integer
            )
          ),

        last_error_code = CASE
          WHEN q.status <> 'pending'
          THEN 'REQUEST_CLOSED'
          WHEN o.attempts >= $5::integer
          THEN 'ATTEMPTS_EXHAUSTED'
          ELSE $4
        END,

        lease_token = NULL,
        lease_owner = NULL,
        locked_until = NULL

      FROM sterile.staff_requests q

      WHERE o.id = $1::uuid
        AND o.status = 'processing'
        AND o.transport = 'mock'
        AND o.lease_token = $2::uuid
        AND o.lease_owner = $3
        AND o.locked_until > clock_timestamp()
        AND q.id::text = o.payload ->> 'requestId'
      `,
      [job.id, job.leaseToken, job.leaseOwner, code, MAX_ATTEMPTS],
    );

    return result.rowCount === 1;
  }

  async recoverExpired(sessionId: string): Promise<number> {
    const id = parseSessionId(sessionId);

    const result = await this.pool.query(
      `
      UPDATE sterile.outbox_events o
      SET
        status = CASE
          WHEN q.status <> 'pending'
            OR o.attempts >= $2::integer
          THEN 'failed'
          ELSE 'pending'
        END,

        last_error_code = CASE
          WHEN q.status <> 'pending'
          THEN 'REQUEST_CLOSED'
          WHEN o.attempts >= $2::integer
          THEN 'ATTEMPTS_EXHAUSTED'
          ELSE 'MOCK_LEASE_EXPIRED'
        END,

        available_at = clock_timestamp(),

        lease_token = NULL,
        lease_owner = NULL,
        locked_until = NULL

      FROM sterile.staff_requests q

      WHERE o.status = 'processing'
        AND o.transport = 'mock'
        AND o.payload ->> 'sessionId' = $1
        AND q.session_id = $1::uuid
        AND q.id::text = o.payload ->> 'requestId'
        AND o.locked_until <= clock_timestamp()
      `,
      [id, MAX_ATTEMPTS],
    );

    return result.rowCount ?? 0;
  }
}
