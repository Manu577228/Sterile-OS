import type pg from 'pg';

import type { LedgerSnapshot } from '@sterile/core';

import { parseSessionId } from '../security/session-id.js';

export interface LedgerReader {
  getLedger(sessionId: string): Promise<LedgerSnapshot>;
}

const RECORD_LIMIT = 100;

export class PostgresLedgerReader implements LedgerReader {
  constructor(private readonly pool: pg.Pool) {}

  async getLedger(sessionId: string): Promise<LedgerSnapshot> {
    const id = parseSessionId(sessionId);

    const result = await this.pool.query<{
      ledger: LedgerSnapshot;
    }>(
      `
      WITH target AS (
        SELECT id, revision
        FROM sterile.simulation_sessions
        WHERE id = $1
      ),

      run_page AS (
        SELECT *
        FROM sterile.simulation_runs
        WHERE session_id = $1
        ORDER BY start_revision DESC
        LIMIT $2
      ),

      implant_page AS (
        SELECT *
        FROM sterile.implant_records
        WHERE session_id = $1
        ORDER BY created_revision DESC, id
        LIMIT $2
      ),

      staff_page AS (
        SELECT *
        FROM sterile.staff_requests
        WHERE session_id = $1
        ORDER BY requested_revision DESC, id
        LIMIT $2
      )

      SELECT jsonb_build_object(

        'sessionId', target.id,
        'revision', target.revision,
        'limit', $2::integer,

        'runs', COALESCE((
          SELECT jsonb_agg(
            jsonb_build_object(
              'id', r.id,
              'startRevision', r.start_revision,
              'endRevision', r.end_revision,
              'createdAt', r.created_at,
              'closedAt', r.closed_at
            )
            ORDER BY r.start_revision DESC
          )
          FROM run_page r
        ), '[]'::jsonb),

        'implants', COALESCE((
          SELECT jsonb_agg(
            jsonb_build_object(
              'id', i.id,
              'runId', i.run_id,
              'version', i.version,
              'size', i.size,
              'lot', i.lot,
              'status', i.status,
              'createdRevision', i.created_revision,
              'createdAt', i.created_at,
              'documentedAt', i.documented_at,
              'supersededAt', i.superseded_at
            )
            ORDER BY i.created_revision DESC, i.id
          )
          FROM implant_page i
        ), '[]'::jsonb),

        'staffRequests', COALESCE((
          SELECT jsonb_agg(
            jsonb_build_object(
              'id', q.id,
              'runId', q.run_id,
              'status', q.status,
              'requestedBy', q.requested_by,
              'requestedRevision', q.requested_revision,
              'requestedAt', q.requested_at,
              'acknowledgedBy', q.acknowledged_by,
              'acknowledgedRevision', q.acknowledged_revision,
              'acknowledgedAt', q.acknowledged_at,
              'cancelledRevision', q.cancelled_revision,
              'cancelledAt', q.cancelled_at
            )
            ORDER BY q.requested_revision DESC, q.id
          )
          FROM staff_page q
        ), '[]'::jsonb),

        
        'notifications', COALESCE((
          SELECT jsonb_agg(
            jsonb_build_object(
              'id', o.id,
              'requestId', o.payload ->> 'requestId',
              'runId', o.payload ->> 'runId',
              'eventType', o.event_type,
              'status', o.status,
              'transport', o.transport,
              'smsState', to_jsonb(o) ->> 'sms_state',
              'attempts', o.attempts,
              'availableAt', o.available_at,
              'lockedUntil', o.locked_until,
              'deliveredAt', o.delivered_at,
              'providerReceipt', o.provider_receipt,
              'lastErrorCode', o.last_error_code,
              'createdAt', o.created_at
            )
            ORDER BY o.created_at DESC, o.id
          )
          FROM (
            SELECT e.*
            FROM sterile.outbox_events e
            JOIN sterile.audit_events a
              ON a.id = e.audit_event_id
            WHERE a.session_id = $1
              AND e.event_type = 'staff.review_requested'
            ORDER BY e.created_at DESC, e.id
            LIMIT $2
          ) o
        ), '[]'::jsonb),

'totals', jsonb_build_object(
          'notifications', (
            SELECT COUNT(*)
            FROM sterile.outbox_events o
            JOIN sterile.audit_events a
              ON a.id = o.audit_event_id
            WHERE a.session_id = $1
              AND o.event_type = 'staff.review_requested'
          ),

          'runs', (
            SELECT COUNT(*)
            FROM sterile.simulation_runs
            WHERE session_id = $1
          ),
          'implants', (
            SELECT COUNT(*)
            FROM sterile.implant_records
            WHERE session_id = $1
          ),
          'staffRequests', (
            SELECT COUNT(*)
            FROM sterile.staff_requests
            WHERE session_id = $1
          )
        )

      ) AS ledger
      FROM target
      `,
      [id, RECORD_LIMIT],
    );

    if (result.rows.length === 0) {
      return {
        sessionId: id,
        revision: 0,
        runs: [],
        implants: [],
        staffRequests: [],
        notifications: [],
        totals: {
          runs: 0,
          implants: 0,
          staffRequests: 0,
          notifications: 0,
        },
        limit: RECORD_LIMIT,
      };
    }

    const ledger = result.rows[0].ledger;

    if (ledger.sessionId !== id || !Number.isSafeInteger(ledger.revision) || ledger.revision < 0) {
      throw new Error('Invalid stored ledger snapshot');
    }

    return ledger;
  }
}
