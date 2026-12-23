CREATE TABLE IF NOT EXISTS enquiries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    property_code VARCHAR(32) NOT NULL,
    property_title VARCHAR(200) NOT NULL,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(180) NOT NULL,
    customer_phone VARCHAR(24) NOT NULL,
    agent_id BIGINT NOT NULL,
    agent_name VARCHAR(120) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'NEW',
    idempotency_key VARCHAR(120) NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_enquiries_customer ON enquiries (customer_id);
CREATE INDEX idx_enquiries_agent ON enquiries (agent_id);
CREATE INDEX idx_enquiries_property ON enquiries (property_id);

CREATE TABLE IF NOT EXISTS enquiry_responses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    enquiry_id BIGINT NOT NULL,
    responder_id BIGINT NOT NULL,
    responder_name VARCHAR(120) NOT NULL,
    responder_role VARCHAR(32) NOT NULL,
    response_text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_enquiry_resp_enq FOREIGN KEY (enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
);
