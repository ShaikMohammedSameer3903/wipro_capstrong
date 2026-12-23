CREATE TABLE IF NOT EXISTS agent_availability (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    agent_id BIGINT NOT NULL,
    day_of_week INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_duration_minutes INT NOT NULL DEFAULT 60,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_agent_availability_day UNIQUE (agent_id, day_of_week)
);

CREATE TABLE IF NOT EXISTS visit_appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    property_code VARCHAR(40) NOT NULL,
    property_title VARCHAR(200) NOT NULL,
    property_city VARCHAR(100) NULL,
    property_locality VARCHAR(150) NULL,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(30) NULL,
    agent_id BIGINT NOT NULL,
    agent_name VARCHAR(120) NOT NULL,
    agent_email VARCHAR(255) NULL,
    visit_date DATE NOT NULL,
    slot_start TIME NOT NULL,
    slot_end TIME NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED',
    customer_notes VARCHAR(500) NULL,
    agent_notes VARCHAR(500) NULL,
    cancellation_reason VARCHAR(500) NULL,
    idempotency_key VARCHAR(120) NULL,
    active_agent_slot_lock VARCHAR(120) NULL,
    active_property_slot_lock VARCHAR(120) NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_visit_idempotency UNIQUE (idempotency_key),
    CONSTRAINT uq_visit_active_agent_slot UNIQUE (active_agent_slot_lock),
    CONSTRAINT uq_visit_active_property_slot UNIQUE (active_property_slot_lock)
);

CREATE INDEX idx_visit_customer_date ON visit_appointments (customer_id, visit_date);
CREATE INDEX idx_visit_agent_date ON visit_appointments (agent_id, visit_date);
CREATE INDEX idx_visit_property_date ON visit_appointments (property_id, visit_date);
CREATE INDEX idx_visit_status ON visit_appointments (status);
