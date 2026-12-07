-- Durable notification jobs for newly created staff requests.
-- Historical requests are deliberately not enqueued.
-- No external notification is sent by this migration.

CREATE INDEX outbox_pending_available_idx
ON sterile.outbox_events (
    available_at,
    created_at,
    id
)
WHERE status = 'pending';

CREATE INDEX outbox_staff_request_idx
ON sterile.outbox_events (
    (payload ->> 'requestId')
)
WHERE event_type = 'staff.review_requested';

CREATE FUNCTION sterile.enqueue_staff_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_audit_id BIGINT;
BEGIN

    IF NEW.status <> 'pending' THEN
        RETURN NEW;
    END IF;

    SELECT id
    INTO STRICT v_audit_id
    FROM sterile.audit_events
    WHERE session_id = NEW.session_id
      AND revision = NEW.requested_revision
      AND action = 'dispatch';

    INSERT INTO sterile.outbox_events (
        id,
        audit_event_id,
        event_type,
        payload,
        status,
        attempts,
        available_at
    )
    VALUES (
        gen_random_uuid(),
        v_audit_id,
        'staff.review_requested',
        jsonb_build_object(
            'schemaVersion', 1,
            'requestId', NEW.id,
            'sessionId', NEW.session_id,
            'runId', NEW.run_id,
            'requestedRevision', NEW.requested_revision,
            'synthetic', true
        ),
        'pending',
        0,
        NOW()
    );

    RETURN NEW;

END;
$$;

CREATE TRIGGER staff_enqueue_notification
AFTER INSERT
ON sterile.staff_requests
FOR EACH ROW
EXECUTE FUNCTION sterile.enqueue_staff_notification();

-- Prevent pending notifications from being sent after
-- their associated staff request has been closed.
--
-- Until an explicit cancelled outbox status is added,
-- use a terminal failed status with a cancellation code.

CREATE FUNCTION sterile.cancel_closed_staff_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    IF OLD.status = 'pending'
       AND NEW.status IN ('acknowledged', 'cancelled')
    THEN

        UPDATE sterile.outbox_events
        SET
            status = 'failed',
            last_error_code = 'REQUEST_CLOSED',
            locked_until = NULL
        WHERE event_type = 'staff.review_requested'
          AND payload ->> 'requestId' = NEW.id::text
          AND status = 'pending';

    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER staff_cancel_notification
AFTER UPDATE OF status
ON sterile.staff_requests
FOR EACH ROW
EXECUTE FUNCTION sterile.cancel_closed_staff_notification();
