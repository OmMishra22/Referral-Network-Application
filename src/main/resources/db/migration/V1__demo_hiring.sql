CREATE TABLE company (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE demo_hr_membership (
    username VARCHAR(50) PRIMARY KEY,
    company_id BIGINT NOT NULL,
    FOREIGN KEY (company_id) REFERENCES company(id)
);

CREATE TABLE job_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    FOREIGN KEY (company_id) REFERENCES company(id),
    INDEX recent_roles (company_id, id)
);

INSERT INTO company VALUES (1, 'Maple Studio'), (2, 'Cedar Works');
INSERT INTO demo_hr_membership VALUES ('hr', 1);
