CREATE TABLE task_completion (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    task_type VARCHAR(40) NOT NULL,
    completed_ms BIGINT NOT NULL,
    INDEX owner_time (username, completed_ms)
);
