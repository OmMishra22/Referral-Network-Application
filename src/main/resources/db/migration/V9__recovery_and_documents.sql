ALTER TABLE member_account ADD COLUMN recovery_hash VARCHAR(255),
    ADD COLUMN credential_version BIGINT NOT NULL DEFAULT 0;

CREATE TABLE member_resume (
    username VARCHAR(50) PRIMARY KEY,
    revision CHAR(36) NOT NULL,
    document MEDIUMBLOB NOT NULL,
    FOREIGN KEY(username) REFERENCES sample_profile(username)
);

CREATE TABLE referral_resume (
    referral_id BIGINT PRIMARY KEY,
    document MEDIUMBLOB NOT NULL,
    FOREIGN KEY(referral_id) REFERENCES referral_case(id)
);
