-- Project committed implant state into relational history.
-- The deterministic core remains the authoritative
-- source of workflow decisions.

CREATE FUNCTION sterile.project_implant_event(
    p_session UUID,
    p_revision BIGINT,
    p_action TEXT,
    p_snapshot JSONB,
    p_created_at TIMESTAMPTZ
)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    v_run UUID;
    v_draft JSONB;
    v_version INTEGER;
    v_size INTEGER;
    v_lot TEXT;
    v_status TEXT;
    v_existing sterile.implant_records%ROWTYPE;
BEGIN

    -- A reset closes the previous workflow.
    -- Preserve documented and superseded records.
    -- Only unfinished active drafts become abandoned.

    IF p_action = 'reset' THEN

        UPDATE sterile.implant_records i
        SET status = 'abandoned'
        FROM sterile.simulation_runs r
        WHERE i.session_id = p_session
          AND i.session_id = r.session_id
          AND i.run_id = r.id
          AND r.end_revision = p_revision
          AND i.status IN (
              'draft',
              'review_required',
              'pending_confirmation'
          );

        RETURN;

    END IF;

    -- Resolve the run containing this audit revision.
    -- Supports historical backfill and live transactions.

    SELECT id
    INTO STRICT v_run
    FROM sterile.simulation_runs
    WHERE session_id = p_session
      AND start_revision <= p_revision
      AND (
          end_revision IS NULL
          OR p_revision < end_revision
      );

    IF NOT (p_snapshot ? 'draft') THEN
        RAISE EXCEPTION 'Missing draft field in snapshot';
    END IF;

    v_draft := p_snapshot -> 'draft';

    IF v_draft = 'null'::jsonb THEN

        IF p_action IN (
            'capture',
            'correct',
            'verify',
            'confirm'
        ) THEN
            RAISE EXCEPTION
                'Implant command produced no draft';
        END IF;

        RETURN;

    END IF;

    IF jsonb_typeof(v_draft) <> 'object' THEN
        RAISE EXCEPTION 'Invalid implant draft';
    END IF;

    v_version := (v_draft ->> 'version')::integer;
    v_size := (v_draft ->> 'size')::integer;
    v_lot := v_draft ->> 'lot';
    v_status := v_draft ->> 'status';

    IF v_version IS NULL
       OR v_version < 1
       OR v_size IS NULL
       OR v_size NOT IN (4, 5)
       OR v_lot IS NULL
       OR length(btrim(v_lot)) = 0
       OR v_status IS NULL
       OR v_status NOT IN (
           'draft',
           'review_required',
           'pending_confirmation',
           'documented'
       )
    THEN
        RAISE EXCEPTION
            'Invalid implant snapshot fields';
    END IF;

    SELECT *
    INTO v_existing
    FROM sterile.implant_records
    WHERE session_id = p_session
      AND run_id = v_run
      AND version = v_version;

    IF NOT FOUND THEN

        IF p_action NOT IN ('capture', 'correct') THEN
            RAISE EXCEPTION
                'Implant version missing from ledger';
        END IF;

        -- Never replace a previously documented implant.

        IF EXISTS (
            SELECT 1
            FROM sterile.implant_records
            WHERE session_id = p_session
              AND run_id = v_run
              AND status = 'documented'
        ) THEN
            RAISE EXCEPTION
                'Documented implant cannot be superseded';
        END IF;

        -- Preserve unfinished previous versions.

        UPDATE sterile.implant_records
        SET
            status = 'superseded',
            superseded_at = p_created_at
        WHERE session_id = p_session
          AND run_id = v_run
          AND status IN (
              'draft',
              'review_required',
              'pending_confirmation'
          );

        INSERT INTO sterile.implant_records (
            id,
            session_id,
            run_id,
            version,
            size,
            lot,
            status,
            created_revision,
            documented_at,
            created_at
        )
        VALUES (
            gen_random_uuid(),
            p_session,
            v_run,
            v_version,
            v_size,
            v_lot,
            v_status,
            p_revision,
            CASE
                WHEN v_status = 'documented'
                THEN p_created_at
                ELSE NULL
            END,
            p_created_at
        );

    ELSE

        -- Identity fields must never change within
        -- the same implant version.

        IF v_existing.size IS DISTINCT FROM v_size
           OR v_existing.lot IS DISTINCT FROM v_lot
        THEN
            RAISE EXCEPTION
                'Implant identity changed without new version';
        END IF;

        IF v_existing.status IN (
            'superseded',
            'abandoned'
        ) THEN
            RAISE EXCEPTION
                'Inactive implant version cannot be restored';
        END IF;

        IF v_existing.status = 'documented'
           AND v_status <> 'documented'
        THEN
            RAISE EXCEPTION
                'Documented implant status cannot be reversed';
        END IF;

        IF v_existing.status IS DISTINCT FROM v_status THEN

            UPDATE sterile.implant_records
            SET
                status = v_status,
                documented_at = CASE
                    WHEN v_status = 'documented'
                    THEN COALESCE(
                        documented_at,
                        p_created_at
                    )
                    ELSE NULL
                END
            WHERE id = v_existing.id;

        END IF;

    END IF;

END;
$$;

-- Historical projection.
-- Abort safely if the target table is already populated.
-- Prevent accidental duplicate backfill.

DO $$
DECLARE
    event RECORD;
BEGIN

    IF EXISTS (
        SELECT 1
        FROM sterile.implant_records
    ) THEN
        RAISE EXCEPTION
            'Implant projection table must be empty before initial backfill';
    END IF;

    FOR event IN
        SELECT
            session_id,
            revision,
            action,
            state_snapshot,
            created_at
        FROM sterile.audit_events
        ORDER BY session_id, revision
    LOOP

        PERFORM sterile.project_implant_event(
            event.session_id,
            event.revision,
            event.action,
            event.state_snapshot,
            event.created_at
        );

    END LOOP;

END;
$$;

-- Install the live projection trigger.
-- PostgreSQL executes triggers of the same type
-- alphabetically. "zz_" places this after the existing
-- audit_maintain_simulation_run trigger.

CREATE FUNCTION sterile.project_implant_after_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    PERFORM sterile.project_implant_event(
        NEW.session_id,
        NEW.revision,
        NEW.action,
        NEW.state_snapshot,
        NEW.created_at
    );

    RETURN NEW;

END;
$$;

CREATE TRIGGER zz_audit_project_implant
    AFTER INSERT
    ON sterile.audit_events
    FOR EACH ROW
    EXECUTE FUNCTION sterile.project_implant_after_audit();
