CREATE TABLE test_mailbox (
    username VARCHAR(50) PRIMARY KEY,
    address VARCHAR(150) NOT NULL,
    sample_code CHAR(8),
    expires_ms BIGINT NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE google_identity (
    subject VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    profile_key VARCHAR(50) UNIQUE NOT NULL
);
