CREATE TABLE pilot_admin (
    username VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL,
    review_hr BOOLEAN NOT NULL,
    manage_admins BOOLEAN NOT NULL,
    view_audit BOOLEAN NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    must_rotate BOOLEAN NOT NULL DEFAULT FALSE,
    credential_version BIGINT NOT NULL DEFAULT 1,
    CHECK (review_hr OR manage_admins OR view_audit)
);

CREATE TABLE admin_audit (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    actor VARCHAR(32) NOT NULL,
    operation VARCHAR(80) NOT NULL,
    target_name VARCHAR(50) NOT NULL,
    company_id BIGINT,
    occurred_ms BIGINT NOT NULL
);

ALTER TABLE career_profile ADD COLUMN request_version BIGINT NOT NULL DEFAULT 1,
    ADD INDEX pending_hr(requested_company,username);

CREATE TABLE member_notice (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    kind VARCHAR(40) NOT NULL,
    created_ms BIGINT NOT NULL,
    seen BOOLEAN NOT NULL DEFAULT FALSE,
    case_id BIGINT,
    email_status VARCHAR(12) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    next_attempt BIGINT NOT NULL DEFAULT 0,
    INDEX inbox_owner(username,id),
    INDEX unread_owner(username,seen),
    INDEX dispatch(email_status,next_attempt,id),
    INDEX case_notices(case_id)
);
