CREATE TABLE member_connection (
    member_a VARCHAR(50) NOT NULL,
    member_b VARCHAR(50) NOT NULL,
    sender VARCHAR(50) NOT NULL,
    accepted BOOLEAN NOT NULL DEFAULT FALSE,
    expires_ms BIGINT NOT NULL,
    PRIMARY KEY(member_a,member_b),
    FOREIGN KEY(member_a) REFERENCES sample_profile(username),
    FOREIGN KEY(member_b) REFERENCES sample_profile(username),
    INDEX incoming(member_b,member_a)
);
