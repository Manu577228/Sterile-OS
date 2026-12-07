-- Persistent staff request projection.
-- All changes occur inside the original command transaction.

ALTER TABLE sterile.staff_requests
ADD COLUMN cancelled_at TIMESTAMPTZ,
ADD COLUMN cancelled_revision BIGINT;

ALTER TABLE sterile.staff_requests
ADD CONSTRAINT staff_cancellation_consistent
CHECK (
    (
        status = 'cancelled'
        AND cancelled_at IS NOT NULL
        AND cancelled_revision IS NOT NULL
        AND cancelled_revision > requested_revision
    )
    OR
    (
        status <> 'cancelled'
        AND cancelled_at IS NULL
        AND cancelled_revision IS NULL
    )
);

ALTER TABLE sterile.staff_requests
ADD CONSTRAINT staff_cancellation_audit_fk
FOREIGN KEY (session_id, cancelled_revision)
REFERENCES sterile.audit_events(session_id, revision)
ON DELETE RESTRICT;

ALTER TABLE sterile.staff_requests
ADD CONSTRAINT staff_dispatch_revision_unique
UNIQUE (session_id, requested_revision);

CREATE UNIQUE INDEX staff_ack_revision_unique
ON sterile.staff_requests(
    session_id,
    acknowledged_revision
)
WHERE acknowledged_revision IS NOT NULL;

CREATE FUNCTION sterile.project_staff_event(
    p_session UUID,
    p_revision BIGINT,
    p_action TEXT,
    p_actor TEXT,
    p_snapshot JSONB,
    p_created_at TIMESTAMPTZ
)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    v_run UUID;
    v_updated INTEGER;
    v_requests BIGINT;
    v_acknowledged BIGINT;
    v_expected_requests BIGINT;
    v_expected_acknowledged BIGINT;
BEGIN

    -- Resolve the run associated with this revision.
    -- Reset revisions belong to the new run.

    SELECT id
    INTO STRICT v_run
    FROM sterile.simulation_runs
    WHERE session_id = p_session
      AND start_revision <= p_revision
      AND (
          end_revision IS NULL
          OR p_revision < end_revision
      );

    IF p_action = 'reset' THEN

        -- Cancel outstanding requests from the closed run.
        -- Previously acknowledged requests remain unchanged.

        UPDATE sterile.staff_requests s
        SET
            status = 'cancelled',
            cancelled_at = p_created_at,
            cancelled_revision = p_revision
        FROM sterile.simulation_runs r
        WHERE s.session_id = p_session
          AND s.session_id = r.session_id
          AND s.run_id = r.id
          AND r.end_revision = p_revision
          AND s.status = 'pending';

    ELSIF p_action = 'dispatch' THEN

        INSERT INTO sterile.staff_requests (
            id,
            session_id,
            run_id,
            requested_revision,
            requested_by,
            status,
            requested_at
        )
        VALUES (
            gen_random_uuid(),
            p_session,
            v_run,
            p_revision,
            p_actor,
            'pending',
            p_created_at
        );

    ELSIF p_action = 'acknowledge' THEN

        UPDATE sterile.staff_requests
        SET
            status = 'acknowledged',
            acknowledged_by = p_actor,
            acknowledged_at = p_created_at,
            acknowledged_revision = p_revision
        WHERE session_id = p_session
          AND run_id = v_run
          AND status = 'pending';

        GET DIAGNOSTICS v_updated = ROW_COUNT;

        IF v_updated <> 1 THEN
            RAISE EXCEPTION
                'Exactly one pending staff request required';
        END IF;

    END IF;

    -- Verify that the relational projection agrees
    -- with the authoritative deterministic state.

    v_expected_requests :=
        (p_snapshot ->> 'requests')::bigint;

    v_expected_acknowledged :=
        (p_snapshot ->> 'acknowledged')::bigint;

    IF v_expected_requests IS NULL
       OR v_expected_acknowledged IS NULL
       OR v_expected_requests < 0
       OR v_expected_acknowledged < 0
       OR v_expected_acknowledged > v_expected_requests
    THEN
        RAISE EXCEPTION
            'Invalid staff counters in state snapshot';
    END IF;

    SELECT
        COUNT(*),
        COUNT(*) FILTER (
            WHERE status = 'acknowledged'
        )
    INTO
        v_requests,
        v_acknowledged
    FROM sterile.staff_requests
    WHERE session_id = p_session
      AND run_id = v_run;

    IF v_requests <> v_expected_requests
       OR v_acknowledged <> v_expected_acknowledged
    THEN
        RAISE EXCEPTION
            'Staff projection does not match session snapshot';
    END IF;

END;
$$;

-- Reconstruct historical staff requests from audit events.

DO $$
DECLARE
    event RECORD;
BEGIN

    IF EXISTS (
        SELECT 1 FROM sterile.staff_requests
    ) THEN
        RAISE EXCEPTION
            'Staff table must be empty before initial backfill';
    END IF;

    FOR event IN
        SELECT
            session_id,
            revision,
            action,
            actor_id,
            state_snapshot,
            created_at
        FROM sterile.audit_events
        ORDER BY session_id, revision
    LOOP

        PERFORM sterile.project_staff_event(
            event.session_id,
            event.revision,
            event.action,
            event.actor_id,
            event.state_snapshot,
            event.created_at
        );

    END LOOP;

END;
$$;

-- Automatically project all future committed transactions.
-- Trigger name places this after run maintenance.

CREATE FUNCTION sterile.project_staff_after_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    PERFORM sterile.project_staff_event(
        NEW.session_id,
        NEW.revision,
        NEW.action,
        NEW.actor_id,
        NEW.state_snapshot,
        NEW.created_at
    );

    RETURN NEW;

END;
$$;

CREATE TRIGGER zz_audit_project_staff
AFTER INSERT
ON sterile.audit_events
FOR EACH ROW
EXECUTE FUNCTION sterile.project_staff_after_audit();
