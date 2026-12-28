ALTER TABLE job_role ADD COLUMN is_open BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE referral_case (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    candidate VARCHAR(50) NOT NULL,
    candidate_name VARCHAR(60) NOT NULL,
    referrer VARCHAR(50) NOT NULL,
    company_id BIGINT NOT NULL,
    job_id BIGINT,
    title VARCHAR(100) NOT NULL,
    link VARCHAR(500) NOT NULL DEFAULT '',
    note VARCHAR(600) NOT NULL DEFAULT '',
    recipient VARCHAR(50),
    recipient_name VARCHAR(60),
    recipient_headline VARCHAR(100),
    vouch VARCHAR(600),
    stage VARCHAR(20) NOT NULL,
    deadline BIGINT,
    hold_until BIGINT,
    reminded BOOLEAN NOT NULL DEFAULT FALSE,
    delivered_at BIGINT,
    withdrawn_at BIGINT,
    FOREIGN KEY(candidate) REFERENCES sample_profile(username),
    FOREIGN KEY(referrer) REFERENCES sample_profile(username),
    FOREIGN KEY(recipient) REFERENCES sample_profile(username),
    FOREIGN KEY(company_id) REFERENCES company(id),
    FOREIGN KEY(job_id) REFERENCES job_role(id),
    INDEX by_candidate(candidate,id),
    INDEX by_referrer(referrer,stage,deadline),
    INDEX by_recipient(recipient,id),
    INDEX reverse_edge(candidate,referrer,delivered_at)
);

CREATE TABLE company_reservation (
    candidate VARCHAR(50) NOT NULL,
    company_id BIGINT NOT NULL,
    referral_id BIGINT NOT NULL,
    expires_ms BIGINT NOT NULL,
    PRIMARY KEY(candidate,company_id),
    FOREIGN KEY(referral_id) REFERENCES referral_case(id)
);
