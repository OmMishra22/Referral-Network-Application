ALTER TABLE referral_case
    ADD COLUMN hide_second BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN hide_hr BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN allow_hidden BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN attended_ms BIGINT,
    ADD INDEX delivery_cohort (recipient,delivered_at);
ALTER TABLE sample_profile
    ADD COLUMN discoverable BOOLEAN NOT NULL DEFAULT FALSE,
    ADD INDEX discovery (discoverable,username);
