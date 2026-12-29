CREATE TABLE auth_window (
    bucket BINARY(32) PRIMARY KEY,
    attempts INT NOT NULL,
    expires_ms BIGINT NOT NULL,
    INDEX expiry (expires_ms)
);

CREATE TABLE referrer_invite (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token_hash BINARY(32) UNIQUE,
    owner_name VARCHAR(50) NOT NULL,
    claimant VARCHAR(50),
    company_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    expires_ms BIGINT NOT NULL,
    FOREIGN KEY (owner_name) REFERENCES sample_profile(username),
    FOREIGN KEY (claimant) REFERENCES sample_profile(username),
    INDEX owner_invites(owner_name,id),
    INDEX expiry(expires_ms)
);
