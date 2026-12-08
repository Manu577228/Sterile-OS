-- Opt-in demo SMS transport. Historical mock rows remain unchanged.
ALTER TABLE sterile.outbox_events
  DROP CONSTRAINT outbox_transport_supported,
  DROP CONSTRAINT outbox_mock_receipt_consistency,
  ADD COLUMN sms_sid TEXT,
  ADD COLUMN sms_state TEXT,
  ADD CONSTRAINT outbox_transport_supported CHECK (transport IN ('mock', 'twilio_sms')),
  ADD CONSTRAINT outbox_sms_sid_valid CHECK (sms_sid IS NULL OR sms_sid ~ '^SM[0-9a-fA-F]{32}$'),
  ADD CONSTRAINT outbox_sms_state_valid CHECK (
    (transport = 'mock' AND sms_sid IS NULL AND sms_state IS NULL)
    OR (transport = 'twilio_sms' AND sms_state IS NOT NULL AND sms_state IN
      ('submitting','accepted','queued','sending','sent','delivered','undelivered','failed','unknown','suppressed'))
  ),
  ADD CONSTRAINT outbox_receipt_consistency CHECK (
    (status = 'delivered' AND provider_receipt IS NOT NULL AND
      ((transport = 'mock' AND provider_receipt LIKE 'mock:%') OR
       (transport = 'twilio_sms' AND sms_sid IS NOT NULL AND provider_receipt = sms_sid AND sms_state = 'delivered')))
    OR (status <> 'delivered' AND provider_receipt IS NULL)
  );
CREATE UNIQUE INDEX outbox_unique_sms_sid ON sterile.outbox_events (sms_sid) WHERE sms_sid IS NOT NULL;
-- Existing cancellation trigger suppresses pending/processing mock jobs.
-- SMS submissions cannot be recalled after an external request has begun.
-- The SMS worker rechecks the staff request just before sending; signed callbacks
-- continue to record provider delivery even if the request closes afterwards.
