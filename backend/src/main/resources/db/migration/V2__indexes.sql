-- Indexing strategy:
--  * the due-scan only ever touches PENDING rows  -> partial index, stays tiny forever
--  * the monthly sweep only ever touches SENT rows -> partial index, shrinks as it archives
--  * at most one live link per channel            -> partial unique index (DB-level invariant)

CREATE INDEX idx_reminder_due
    ON reminder (reminder_date, reminder_time)
    WHERE status = 'PENDING';

CREATE INDEX idx_reminder_sent_cleanup
    ON reminder (sent_at)
    WHERE status = 'SENT';

CREATE INDEX idx_reminder_status_date
    ON reminder (status, reminder_date, reminder_time);

CREATE INDEX idx_reminder_updated_at
    ON reminder (updated_at DESC);

CREATE INDEX idx_reminder_channel_channel
    ON reminder_channel (channel);

CREATE INDEX idx_reminder_metadata_gin
    ON reminder USING gin (metadata jsonb_path_ops);

CREATE UNIQUE INDEX uq_integration_connected
    ON integration (type)
    WHERE status = 'CONNECTED';

CREATE INDEX idx_integration_type_status
    ON integration (type, status);

CREATE INDEX idx_delivery_reminder
    ON delivery_attempt (reminder_id, attempted_at DESC);

CREATE UNIQUE INDEX uq_scheduler_run_cleanup
    ON scheduler_run (run_type, run_date)
    WHERE run_type = 'CLEANUP';