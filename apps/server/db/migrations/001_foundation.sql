CREATE SCHEMA IF NOT EXISTS sterile;

-- ==================================================
-- SIMULATION SESSIONS
-- Authoritative current transaction state.
-- ==================================================

CREATE TABLE sterile.simulation_sessions (
    id UUID PRIMARY KEY,

    revision BIGINT NOT NULL DEFAULT 0,

    state JSONB NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT session_revision_valid
        CHECK (
            revision >= 0
            AND revision <= 9007199254740991
        ),

    CONSTRAINT session_state_is_object
        CHECK (jsonb_typeof(state) = 'object'),

    CONSTRAINT session_state_revision_matches
        CHECK (
            state ? 'revision'
            AND jsonb_typeof(state -> 'revision') = 'number'
            AND state -> 'revision' = to_jsonb(revision)
        )
);

-- ==================================================
-- AUDIT EVENTS
-- Historical record of committed transitions.
-- ==================================================

CREATE TABLE sterile.audit_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    session_id UUID NOT NULL
        REFERENCES sterile.simulation_sessions(id)
        ON DELETE RESTRICT,

    revision BIGINT NOT NULL,

    action TEXT NOT NULL,

    actor_id TEXT NOT NULL,
    actor_role TEXT NOT NULL,

    state_snapshot JSONB NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT audit_session_revision_unique
        UNIQUE (session_id, revision),

    CONSTRAINT audit_revision_valid
        CHECK (revision > 0),

    CONSTRAINT audit_action_valid
        CHECK (
            action IN (
                'capture',
                'correct',
                'verify',
                'confirm',
                'dispatch',
                'acknowledge',
                'reset'
            )
        ),

    CONSTRAINT audit_actor_valid
        CHECK (
            length(btrim(actor_id)) BETWEEN 1 AND 128
        ),

    CONSTRAINT audit_role_valid
        CHECK (
            actor_role IN (
                'surgeon',
                'nurse',
                'agent',
                'admin',
                'observer'
            )
        ),

    CONSTRAINT audit_snapshot_revision_matches
        CHECK (
            jsonb_typeof(state_snapshot) = 'object'
            AND state_snapshot ? 'revision'
            AND state_snapshot -> 'revision' = to_jsonb(revision)
        )
);

-- ==================================================
-- IMPLANT RECORDS
-- Relational projection of synthetic implant history.
-- ==================================================

CREATE TABLE sterile.implant_records (
    id UUID PRIMARY KEY,

    session_id UUID NOT NULL
        REFERENCES sterile.simulation_sessions(id)
        ON DELETE RESTRICT,

    run_id UUID NOT NULL,

    version INTEGER NOT NULL,

    size INTEGER NOT NULL,
    lot TEXT NOT NULL,

    status TEXT NOT NULL,

    created_revision BIGINT NOT NULL,

    documented_at TIMESTAMPTZ,
    superseded_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT implant_version_valid
        CHECK (version > 0),

    CONSTRAINT implant_size_valid
        CHECK (size IN (4, 5)),

    CONSTRAINT implant_lot_valid
        CHECK (length(btrim(lot)) > 0),

    CONSTRAINT implant_status_valid
        CHECK (
            status IN (
                'draft',
                'review_required',
                'pending_confirmation',
                'documented',
                'superseded',
                'abandoned'
            )
        ),

    CONSTRAINT implant_documentation_consistent
        CHECK (
            (status = 'documented')
            = (documented_at IS NOT NULL)
        ),

    CONSTRAINT implant_supersession_consistent
        CHECK (
            (status = 'superseded')
            = (superseded_at IS NOT NULL)
        ),

    CONSTRAINT implant_run_version_unique
        UNIQUE (session_id, run_id, version),

    CONSTRAINT implant_creation_audit_fk
        FOREIGN KEY (session_id, created_revision)
        REFERENCES sterile.audit_events(session_id, revision)
        ON DELETE RESTRICT
);

CREATE UNIQUE INDEX implant_single_active_version
    ON sterile.implant_records(session_id, run_id)
    WHERE status IN (
        'draft',
        'review_required',
        'pending_confirmation',
        'documented'
    );

-- ==================================================
-- STAFF REQUESTS
-- Nurse review coordination.
-- ==================================================

CREATE TABLE sterile.staff_requests (
    id UUID PRIMARY KEY,

    session_id UUID NOT NULL
        REFERENCES sterile.simulation_sessions(id)
        ON DELETE RESTRICT,

    run_id UUID NOT NULL,

    requested_revision BIGINT NOT NULL,
    acknowledged_revision BIGINT,

    requested_by TEXT NOT NULL,
    acknowledged_by TEXT,

    status TEXT NOT NULL DEFAULT 'pending',

    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    acknowledged_at TIMESTAMPTZ,

    CONSTRAINT staff_request_status_valid
        CHECK (
            status IN (
                'pending',
                'acknowledged',
                'cancelled'
            )
        ),

    CONSTRAINT staff_acknowledgement_consistent
        CHECK (
            (
                status = 'acknowledged'
                AND acknowledged_by IS NOT NULL
                AND acknowledged_at IS NOT NULL
                AND acknowledged_revision IS NOT NULL
            )
            OR
            (
                status <> 'acknowledged'
                AND acknowledged_by IS NULL
                AND acknowledged_at IS NULL
                AND acknowledged_revision IS NULL
            )
        ),

    CONSTRAINT staff_acknowledgement_revision_valid
        CHECK (
            acknowledged_revision IS NULL
            OR acknowledged_revision > requested_revision
        ),

    CONSTRAINT staff_request_audit_fk
        FOREIGN KEY (session_id, requested_revision)
        REFERENCES sterile.audit_events(session_id, revision),

    CONSTRAINT staff_acknowledgement_audit_fk
        FOREIGN KEY (session_id, acknowledged_revision)
        REFERENCES sterile.audit_events(session_id, revision)
);

CREATE UNIQUE INDEX staff_single_pending_request
    ON sterile.staff_requests(session_id)
    WHERE status = 'pending';

-- ==================================================
-- IDEMPOTENCY KEYS
-- Durable logical command execution identity.
-- ==================================================

CREATE TABLE sterile.idempotency_keys (
    session_id UUID NOT NULL,

    actor_id TEXT NOT NULL,
    request_key UUID NOT NULL,

    fingerprint TEXT NOT NULL,

    response_snapshot JSONB NOT NULL,

    committed_revision BIGINT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (
        session_id,
        actor_id,
        request_key
    ),

    CONSTRAINT idempotency_actor_valid
        CHECK (
            length(btrim(actor_id)) BETWEEN 1 AND 128
        ),

    CONSTRAINT idempotency_fingerprint_valid
        CHECK (length(fingerprint) > 0),

    CONSTRAINT idempotency_response_valid
        CHECK (
            jsonb_typeof(response_snapshot) = 'object'
            AND response_snapshot ? 'revision'
            AND response_snapshot -> 'revision'
                = to_jsonb(committed_revision)
        ),

    CONSTRAINT idempotency_audit_fk
        FOREIGN KEY (
            session_id,
            committed_revision
        )
        REFERENCES sterile.audit_events(
            session_id,
            revision
        )
        ON DELETE RESTRICT
);

-- ==================================================
-- TRANSACTIONAL OUTBOX
-- Future reliable external notification delivery.
-- ==================================================

CREATE TABLE sterile.outbox_events (
    id UUID PRIMARY KEY,

    audit_event_id BIGINT NOT NULL
        REFERENCES sterile.audit_events(id)
        ON DELETE RESTRICT,

    event_type TEXT NOT NULL,

    payload JSONB NOT NULL,

    status TEXT NOT NULL DEFAULT 'pending',

    attempts INTEGER NOT NULL DEFAULT 0,

    available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    locked_until TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,

    last_error_code TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT outbox_event_unique
        UNIQUE (audit_event_id, event_type),

    CONSTRAINT outbox_status_valid
        CHECK (
            status IN (
                'pending',
                'processing',
                'delivered',
                'failed'
            )
        ),

    CONSTRAINT outbox_attempts_valid
        CHECK (attempts >= 0),

    CONSTRAINT outbox_payload_valid
        CHECK (jsonb_typeof(payload) = 'object'),

    CONSTRAINT outbox_delivery_consistent
        CHECK (
            (status = 'delivered')
            = (delivered_at IS NOT NULL)
        )
);

-- ==================================================
-- QUERY INDEXES
-- ==================================================

CREATE INDEX sessions_updated_idx
    ON sterile.simulation_sessions(updated_at DESC);

CREATE INDEX implant_session_idx
    ON sterile.implant_records(session_id, created_at DESC);

CREATE INDEX staff_session_idx
    ON sterile.staff_requests(session_id, requested_at DESC);

CREATE INDEX audit_created_idx
    ON sterile.audit_events(created_at DESC);

CREATE INDEX outbox_available_idx
    ON sterile.outbox_events(available_at, created_at)
    WHERE status IN ('pending', 'processing');

-- ==================================================
-- AUDIT MUTATION PROTECTION
-- ==================================================

CREATE FUNCTION sterile.reject_audit_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'Audit events cannot be updated or deleted'
        USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER audit_events_immutable
    BEFORE UPDATE OR DELETE
    ON sterile.audit_events
    FOR EACH ROW
    EXECUTE FUNCTION sterile.reject_audit_mutation();

CREATE TRIGGER audit_events_no_truncate
    BEFORE TRUNCATE
    ON sterile.audit_events
    FOR EACH STATEMENT
    EXECUTE FUNCTION sterile.reject_audit_mutation();
