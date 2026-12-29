CREATE TABLE career_profile (
    username VARCHAR(50) PRIMARY KEY,
    email VARCHAR(254) NOT NULL DEFAULT '',
    mobile VARCHAR(20) NOT NULL DEFAULT '',
    requested_company BIGINT,
    location VARCHAR(100) NOT NULL DEFAULT '',
    experience VARCHAR(800) NOT NULL DEFAULT '',
    education VARCHAR(500) NOT NULL DEFAULT '',
    projects VARCHAR(600) NOT NULL DEFAULT '',
    certifications VARCHAR(300) NOT NULL DEFAULT '',
    preferences VARCHAR(300) NOT NULL DEFAULT '',
    portfolio VARCHAR(300) NOT NULL DEFAULT '',
    FOREIGN KEY(username) REFERENCES sample_profile(username),
    FOREIGN KEY(requested_company) REFERENCES company(id)
);
