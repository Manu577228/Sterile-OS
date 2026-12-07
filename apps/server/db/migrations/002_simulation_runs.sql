CREATE TABLE sterile.simulation_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    session_id UUID NOT NULL
        REFERENCES sterile.simulation_sessions(id)
        ON DELETE RESTRICT,

    start_revision BIGINT NOT NULL,
    end_revision BIGINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at TIMESTAMPTZ,

    CONSTRAINT run_start_revision_valid
        CHECK (start_revision >= 0),

    CONSTRAINT run_end_revision_valid
        CHECK (
            end_revision IS NULL
            OR end_revision > start_revision
        ),

    CONSTRAINT run_closure_consistent
        CHECK (
            (end_revision IS NULL)
            = (closed_at IS NULL)
        ),

    CONSTRAINT run_session_start_unique
        UNIQUE (session_id, start_revision),

    CONSTRAINT run_session_identity_unique
        UNIQUE (session_id, id)
);

CREATE UNIQUE INDEX simulation_single_active_run
    ON sterile.simulation_runs(session_id)
    WHERE end_revision IS NULL;

-- Backfill historical run boundaries from audit events.
-- Revision zero represents the initial simulation.
-- Every reset starts a new run.

WITH boundaries AS (
    SELECT
        id AS session_id,
        0::bigint AS start_revision,
        created_at
    FROM sterile.simulation_sessions

    UNION ALL

    SELECT
        session_id,
        revision AS start_revision,
        created_at
    FROM sterile.audit_events
    WHERE action = 'reset'
),
intervals AS (
    SELECT
        session_id,
        start_revision,
        created_at,

        LEAD(start_revision) OVER (
            PARTITION BY session_id
            ORDER BY start_revision
        ) AS end_revision,

        LEAD(created_at) OVER (
            PARTITION BY session_id
            ORDER BY start_revision
        ) AS closed_at

    FROM boundaries
)
INSERT INTO sterile.simulation_runs (
    session_id,
    start_revision,
    end_revision,
    created_at,
    closed_at
)
SELECT
    session_id,
    start_revision,
    end_revision,
    created_at,
    closed_at
FROM intervals;

-- Enforce that implant and staff records reference
-- a run belonging to their own session.

ALTER TABLE sterile.implant_records
ADD CONSTRAINT implant_session_run_fk
FOREIGN KEY (session_id, run_id)
REFERENCES sterile.simulation_runs(session_id, id)
ON DELETE RESTRICT;

ALTER TABLE sterile.staff_requests
ADD CONSTRAINT staff_session_run_fk
FOREIGN KEY (session_id, run_id)
REFERENCES sterile.simulation_runs(session_id, id)
ON DELETE RESTRICT;

-- Maintain run boundaries atomically with audit inserts.

CREATE FUNCTION sterile.maintain_simulation_run()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    active_start BIGINT;
BEGIN
    SELECT start_revision
    INTO active_start
    FROM sterile.simulation_runs
    WHERE session_id = NEW.session_id
      AND end_revision IS NULL
    FOR UPDATE;

    IF NOT FOUND THEN

        IF NEW.revision <> 1 THEN
            RAISE EXCEPTION
                'Missing active simulation run'
                USING ERRCODE = '55000';
        END IF;

        INSERT INTO sterile.simulation_runs (
            session_id,
            start_revision,
            created_at
        )
        VALUES (
            NEW.session_id,
            0,
            NEW.created_at
        );

        active_start := 0;

    END IF;

    IF NEW.revision <= active_start THEN
        RAISE EXCEPTION
            'Invalid simulation run revision'
            USING ERRCODE = '55000';
    END IF;

    IF NEW.action = 'reset' THEN

        UPDATE sterile.simulation_runs
        SET
            end_revision = NEW.revision,
            closed_at = NEW.created_at
        WHERE session_id = NEW.session_id
          AND end_revision IS NULL;

        INSERT INTO sterile.simulation_runs (
            session_id,
            start_revision,
            created_at
        )
        VALUES (
            NEW.session_id,
            NEW.revision,
            NEW.created_at
        );

    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER audit_maintain_simulation_run
    AFTER INSERT
    ON sterile.audit_events
    FOR EACH ROW
    EXECUTE FUNCTION sterile.maintain_simulation_run();
