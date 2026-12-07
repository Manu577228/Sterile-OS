-- Harden cancellation of pending and claimed mock jobs.
-- External notification delivery remains disabled.

CREATE OR REPLACE FUNCTION sterile.cancel_closed_staff_notification()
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
            locked_until = NULL,
            lease_token = NULL,
            lease_owner = NULL
        WHERE event_type = 'staff.review_requested'
          AND transport = 'mock'
          AND payload ->> 'requestId' = NEW.id::text
          AND status IN ('pending', 'processing');

    END IF;

    RETURN NEW;

END;
$$;

-- Repair outstanding mock jobs belonging to
-- already closed requests.
-- Preserve completed mock receipts.

UPDATE sterile.outbox_events o
SET
    status = 'failed',
    last_error_code = 'REQUEST_CLOSED',
    locked_until = NULL,
    lease_token = NULL,
    lease_owner = NULL
FROM sterile.staff_requests q
WHERE o.event_type = 'staff.review_requested'
  AND o.transport = 'mock'
  AND o.payload ->> 'requestId' = q.id::text
  AND q.status IN ('acknowledged', 'cancelled')
  AND o.status IN ('pending', 'processing');

-- Enforce one notification per staff request.

CREATE UNIQUE INDEX outbox_unique_staff_notification
ON sterile.outbox_events (
    (payload ->> 'requestId')
)
WHERE event_type = 'staff.review_requested';
