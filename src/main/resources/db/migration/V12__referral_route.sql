ALTER TABLE referral_case
    ADD COLUMN second_referrer VARCHAR(50),
    ADD COLUMN second_name VARCHAR(60),
    ADD COLUMN second_headline VARCHAR(100),
    ADD COLUMN second_shared_at BIGINT,
    ADD COLUMN second_accepted_at BIGINT,
    ADD COLUMN advance_consent BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN career_snapshot TEXT,
    ADD FOREIGN KEY(second_referrer) REFERENCES sample_profile(username),
    ADD INDEX second_inbox(second_referrer, stage, deadline);
