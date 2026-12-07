-- Notification worker lease and mock transport metadata.
-- No external delivery capability is enabled.

ALTER TABLE sterile.outbox_events
ADD COLUMN lease_token UUID,
ADD COLUMN lease_owner TEXT,
ADD COLUMN transport TEXT NOT NULL DEFAULT 'mock',
ADD COLUMN provider_receipt TEXT;

ALTER TABLE sterile.outbox_events
ADD CONSTRAINT outbox_transport_supported
CHECK (transport = 'mock');

ALTER TABLE sterile.outbox_events
ADD CONSTRAINT outbox_lease_consistency
CHECK (
    (
        status = 'processing'
        AND lease_token IS NOT NULL
        AND lease_owner IS NOT NULL
        AND locked_until IS NOT NULL
    )
    OR
    (
        status <> 'processing'
        AND lease_token IS NULL
        AND lease_owner IS NULL
        AND locked_until IS NULL
    )
);

ALTER TABLE sterile.outbox_events
ADD CONSTRAINT outbox_mock_receipt_consistency
CHECK (
    (
        status = 'delivered'
        AND provider_receipt IS NOT NULL
        AND provider_receipt LIKE 'mock:%'
    )
    OR
    (
        status <> 'delivered'
        AND provider_receipt IS NULL
    )
);

CREATE INDEX outbox_expired_lease_idx
ON sterile.outbox_events (locked_until)
WHERE status = 'processing';

CREATE INDEX outbox_session_scope_idx
ON sterile.outbox_events (
    (payload ->> 'sessionId'),
    available_at
)
WHERE status = 'pending'
  AND transport = 'mock';
