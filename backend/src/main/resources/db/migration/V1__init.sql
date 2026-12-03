-- ReminderApp initial schema.
-- Statuses are varchar + CHECK (not PG enums) so Hibernate @Enumerated(STRING) and
-- Flyway stay in sync without enum migration ceremony.

CREATE TABLE reminder (
    id             UUID PRIMARY KEY,
    title          VARCHAR(160) NOT NULL,
    metadata       JSONB        NOT NULL DEFAULT '{}'::jsonb,
    reminder_date  DATE         NOT NULL,
    reminder_time  TIME         NOT NULL,
    status         VARCHAR(16)  NOT NULL DEFAULT 'PENDING',
    sent_at        TIMESTAMPTZ,
    attempts       INTEGER      NOT NULL DEFAULT 0,
    last_error     TEXT,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    version        INTEGER      NOT NULL DEFAULT 0,
    CONSTRAINT ck_reminder_status CHECK (status IN ('PENDING', 'SENT', 'FAILED', 'ARCHIVED')),
    CONSTRAINT ck_reminder_title CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
    CONSTRAINT ck_reminder_attempts CHECK (attempts >= 0)
);

COMMENT ON COLUMN reminder.reminder_date IS 'Wall-clock date in the business zone (app.timezone).';
COMMENT ON COLUMN reminder.reminder_time IS 'Wall-clock time in the business zone (app.timezone).';

CREATE TABLE reminder_channel (
    reminder_id UUID        NOT NULL REFERENCES reminder (id) ON DELETE CASCADE,
    channel     VARCHAR(16) NOT NULL,
    PRIMARY KEY (reminder_id, channel),
    CONSTRAINT ck_reminder_channel CHECK (channel IN ('WHATSAPP', 'DISCORD'))
);

CREATE TABLE integration (
    id              UUID PRIMARY KEY,
    type            VARCHAR(16) NOT NULL,
    status          VARCHAR(16) NOT NULL,
    config          JSONB       NOT NULL DEFAULT '{}'::jsonb,
    session_ref     VARCHAR(128),
    qr_code         TEXT,
    qr_expires_at   TIMESTAMPTZ,
    last_checked_at TIMESTAMPTZ,
    verified_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_integration_type CHECK (type IN ('WHATSAPP', 'DISCORD')),
    CONSTRAINT ck_integration_status
        CHECK (status IN ('DISCONNECTED', 'QR_PENDING', 'CONNECTED', 'EXPIRED', 'ERROR'))
);

CREATE TABLE delivery_attempt (
    id           UUID PRIMARY KEY,
    reminder_id  UUID        NOT NULL REFERENCES reminder (id) ON DELETE CASCADE,
    channel      VARCHAR(16) NOT NULL,
    status       VARCHAR(16) NOT NULL,
    error        TEXT,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_delivery_channel CHECK (channel IN ('WHATSAPP', 'DISCORD')),
    CONSTRAINT ck_delivery_status CHECK (status IN ('SUCCESS', 'FAILED'))
);

CREATE TABLE scheduler_run (
    id             UUID PRIMARY KEY,
    run_type       VARCHAR(16) NOT NULL,
    run_date       DATE        NOT NULL,
    reminders_seen INTEGER     NOT NULL DEFAULT 0,
    sent           INTEGER     NOT NULL DEFAULT 0,
    failed         INTEGER     NOT NULL DEFAULT 0,
    started_at     TIMESTAMPTZ NOT NULL,
    finished_at    TIMESTAMPTZ,
    CONSTRAINT ck_scheduler_run_type CHECK (run_type IN ('SCAN', 'CLEANUP'))
);