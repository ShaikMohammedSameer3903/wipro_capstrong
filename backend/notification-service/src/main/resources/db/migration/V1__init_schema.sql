CREATE TABLE IF NOT EXISTS service_metadata (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    schema_version VARCHAR(32) NOT NULL,
    initialized_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO service_metadata (service_name, schema_version)
VALUES ('notification-service', 'V1');
