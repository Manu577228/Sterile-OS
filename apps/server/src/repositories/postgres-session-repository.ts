import { lockWorkspaceActor } from '../auth/transaction-access.js';
import type pg from 'pg';

import {
  initial,
  parseCommand,
  authorize,
  CommandValidationError,
  AuthorizationError,
  type Actor,
  type State,
} from '@sterile/core';

import { parseSessionId } from '../security/session-id.js';

import {
  parseIdempotencyKey,
  commandFingerprint,
  IdempotencyError,
} from '../idempotency/idempotency-store.js';

import { executeCommand } from '../services/command-service.js';

import { ApiError } from '../errors/api-error.js';

import type { PersistentRepository, PersistentCommandResult } from './persistent-repository.js';

interface SessionRow {
  revision: string;
  state: State;
}

interface ReplayRow {
  fingerprint: string;
  response_snapshot: State;
}

function readState(row: SessionRow): State {
  const revision = Number(row.revision);

  if (
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !row.state ||
    row.state.revision !== revision
  ) {
    throw new Error('Stored session revision is inconsistent');
  }

  return row.state;
}

export class PostgresSessionRepository implements PersistentRepository {
  constructor(private readonly pool: pg.Pool) {}

  async get(sessionId: string): Promise<State | undefined> {
    const id = parseSessionId(sessionId);

    const result = await this.pool.query<SessionRow>(
      `
        SELECT revision, state
        FROM sterile.simulation_sessions
        WHERE id = $1
        `,
      [id],
    );

    if (result.rows.length === 0) {
      return undefined;
    }

    return readState(result.rows[0]);
  }

  async execute(
    sessionId: string,
    input: unknown,
    actor: Actor,
    requestKey: string,
    authenticatedUserId?: string,
  ): Promise<PersistentCommandResult> {
    const id = parseSessionId(sessionId);

    let command;
    let key;

    try {
      command = parseCommand(input);

      authorize(actor, command.type);

      key = parseIdempotencyKey(requestKey);
    } catch (error) {
      if (error instanceof CommandValidationError) {
        throw new ApiError(400, 'INVALID_COMMAND', error.message);
      }

      if (error instanceof AuthorizationError) {
        throw new ApiError(403, 'FORBIDDEN', 'Action is not permitted');
      }

      if (error instanceof IdempotencyError) {
        throw new ApiError(400, 'INVALID_IDEMPOTENCY_KEY', error.message);
      }

      throw error;
    }

    const fingerprint = commandFingerprint(command);

    const client = await this.pool.connect();

    let transactionOpen = false;
    let discardConnection = false;

    try {
      await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');

      transactionOpen = true;

      await client.query("SET LOCAL lock_timeout = '5s'");

      await client.query("SET LOCAL statement_timeout = '15s'");

      if (authenticatedUserId !== undefined) {
        const trustedActor = await lockWorkspaceActor(client, id, authenticatedUserId);

        if (!trustedActor || trustedActor.id !== actor.id || trustedActor.role !== actor.role) {
          throw new ApiError(403, 'FORBIDDEN', 'Workspace authorization denied');
        }

        actor = trustedActor;
      }

      // Create the initial session row if needed.
      // Concurrent inserts are resolved by the PK.
      await client.query(
        `
        INSERT INTO sterile.simulation_sessions (
          id,
          revision,
          state
        )
        VALUES ($1, 0, $2::jsonb)
        ON CONFLICT (id) DO NOTHING
        `,
        [id, JSON.stringify(initial())],
      );

      // Serialize all mutations for this session.
      const locked = await client.query<SessionRow>(
        `
          SELECT revision, state
          FROM sterile.simulation_sessions
          WHERE id = $1
          FOR UPDATE
          `,
        [id],
      );

      if (locked.rows.length !== 1) {
        throw new Error('Unable to lock simulation session');
      }

      const current = readState(locked.rows[0]);

      // Lookup after acquiring the session lock.
      const previous = await client.query<ReplayRow>(
        `
          SELECT
            fingerprint,
            response_snapshot
          FROM sterile.idempotency_keys
          WHERE session_id = $1
            AND actor_id = $2
            AND request_key = $3
          `,
        [id, actor.id, key],
      );

      if (previous.rows.length > 0) {
        const stored = previous.rows[0];

        if (stored.fingerprint !== fingerprint) {
          throw new ApiError(
            409,
            'IDEMPOTENCY_CONFLICT',
            'Key has already been used for a different command',
          );
        }

        await client.query('COMMIT');
        transactionOpen = false;

        return {
          state: stored.response_snapshot,
          replayed: true,
        };
      }

      // Existing deterministic transaction logic.
      const next = executeCommand(current, command, actor);

      if (!Number.isSafeInteger(next.revision) || next.revision !== current.revision + 1) {
        throw new Error('Invalid next transaction revision');
      }

      const snapshot = JSON.stringify(next);

      // Persist authoritative current state.
      const updated = await client.query(
        `
        UPDATE sterile.simulation_sessions
        SET
          revision = $2,
          state = $3::jsonb,
          updated_at = NOW()
        WHERE id = $1
          AND revision = $4
        `,
        [id, next.revision, snapshot, current.revision],
      );

      if (updated.rowCount !== 1) {
        throw new ApiError(409, 'STALE_REVISION', 'Session changed before commit');
      }

      // Preserve committed transaction history.
      await client.query(
        `
        INSERT INTO sterile.audit_events (
          session_id,
          revision,
          action,
          actor_id,
          actor_role,
          state_snapshot
        )
        VALUES (
          $1, $2, $3, $4, $5, $6::jsonb
        )
        `,
        [id, next.revision, command.type, actor.id, actor.role, snapshot],
      );

      // Record the successful logical operation.
      await client.query(
        `
        INSERT INTO sterile.idempotency_keys (
          session_id,
          actor_id,
          request_key,
          fingerprint,
          response_snapshot,
          committed_revision
        )
        VALUES (
          $1, $2, $3, $4, $5::jsonb, $6
        )
        `,
        [id, actor.id, key, fingerprint, snapshot, next.revision],
      );

      // All three writes become durable together.
      await client.query('COMMIT');

      transactionOpen = false;

      return {
        state: next,
        replayed: false,
      };
    } catch (error) {
      if (transactionOpen) {
        try {
          await client.query('ROLLBACK');
        } catch {
          discardConnection = true;
        }
      } else {
        discardConnection = true;
      }

      throw error;
    } finally {
      client.release(discardConnection);
    }
  }
}
