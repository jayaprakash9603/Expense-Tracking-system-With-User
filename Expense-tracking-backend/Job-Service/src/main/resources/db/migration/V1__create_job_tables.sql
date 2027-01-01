CREATE TABLE jobs (
    id VARCHAR(36) NOT NULL,
    owner_id INT NOT NULL,
    type VARCHAR(120) NOT NULL,
    status VARCHAR(20) NOT NULL,
    idempotency_key VARCHAR(255) NULL,
    input_payload LONGTEXT NULL,
    total_records BIGINT NOT NULL DEFAULT 0,
    processed_records BIGINT NOT NULL DEFAULT 0,
    successful_records BIGINT NOT NULL DEFAULT 0,
    failed_records BIGINT NOT NULL DEFAULT 0,
    retry_count INT NOT NULL DEFAULT 0,
    max_retries INT NOT NULL DEFAULT 3,
    cancel_requested BOOLEAN NOT NULL DEFAULT FALSE,
    last_heartbeat_at TIMESTAMP(6) NULL,
    started_at TIMESTAMP(6) NULL,
    completed_at TIMESTAMP(6) NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT pk_jobs PRIMARY KEY (id),
    CONSTRAINT uk_jobs_owner_idempotency UNIQUE (owner_id, idempotency_key)
);

CREATE TABLE job_results (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_id VARCHAR(36) NOT NULL,
    payload LONGTEXT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT pk_job_results PRIMARY KEY (id),
    CONSTRAINT fk_job_results_job FOREIGN KEY (job_id) REFERENCES jobs(id)
);

CREATE TABLE job_errors (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_id VARCHAR(36) NOT NULL,
    code VARCHAR(80) NOT NULL,
    message LONGTEXT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT pk_job_errors PRIMARY KEY (id),
    CONSTRAINT fk_job_errors_job FOREIGN KEY (job_id) REFERENCES jobs(id)
);

CREATE TABLE job_artifacts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(500) NOT NULL,
    content_type VARCHAR(120) NULL,
    content LONGBLOB NULL,
    created_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT pk_job_artifacts PRIMARY KEY (id),
    CONSTRAINT fk_job_artifacts_job FOREIGN KEY (job_id) REFERENCES jobs(id)
);

CREATE TABLE job_outbox (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_id VARCHAR(36) NOT NULL,
    type VARCHAR(120) NOT NULL,
    payload LONGTEXT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    published_at TIMESTAMP(6) NULL,
    attempt_count INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_job_outbox PRIMARY KEY (id),
    CONSTRAINT fk_job_outbox_job FOREIGN KEY (job_id) REFERENCES jobs(id)
);
CREATE INDEX idx_job_outbox_pending ON job_outbox (published_at, created_at);
