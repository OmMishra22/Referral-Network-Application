ALTER TABLE referral_case ADD COLUMN interview_ms BIGINT,
    ADD COLUMN follow_up_ms BIGINT,
    ADD INDEX hiring_work(recipient,stage,delivered_at);

CREATE TABLE referral_event (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    referral_id BIGINT NOT NULL,
    actor VARCHAR(50) NOT NULL,
    operation VARCHAR(32) NOT NULL,
    stage VARCHAR(20) NOT NULL,
    occurred_ms BIGINT NOT NULL,
    interview_ms BIGINT,
    FOREIGN KEY(referral_id) REFERENCES referral_case(id),
    INDEX case_history(referral_id,id)
);

CREATE TABLE hr_referrer_priority (
    owner_name VARCHAR(50) NOT NULL,
    source_username VARCHAR(50) NOT NULL,
    priority TINYINT NOT NULL CHECK(priority BETWEEN 1 AND 5),
    PRIMARY KEY(owner_name,source_username),
    FOREIGN KEY(owner_name) REFERENCES sample_profile(username),
    FOREIGN KEY(source_username) REFERENCES sample_profile(username)
);
