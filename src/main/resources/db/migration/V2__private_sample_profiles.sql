CREATE TABLE sample_profile (
    username VARCHAR(50) PRIMARY KEY,
    display_name VARCHAR(60) NOT NULL,
    headline VARCHAR(100) NOT NULL DEFAULT '',
    skills VARCHAR(160) NOT NULL DEFAULT '',
    summary VARCHAR(400) NOT NULL DEFAULT ''
);

INSERT INTO sample_profile (username, display_name, headline) VALUES
    ('hr', 'Maya Shah', 'Recruiter at Maple Studio'),
    ('professional', 'Alex Rivera', 'Product engineer');
