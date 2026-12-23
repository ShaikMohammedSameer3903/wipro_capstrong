-- Phase 4 Property Management Schema (normalized MySQL 8 / H2 MySQL-mode)

CREATE TABLE IF NOT EXISTS properties (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_code VARCHAR(32) NOT NULL UNIQUE,
    agent_id BIGINT NOT NULL,
    agent_name VARCHAR(120) NOT NULL,
    agent_email VARCHAR(180) NOT NULL,
    agent_verified BOOLEAN NOT NULL DEFAULT FALSE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(40) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_APPROVAL',
    verification_status VARCHAR(32) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    price DECIMAL(15, 2) NOT NULL,
    negotiable BOOLEAN NOT NULL DEFAULT FALSE,
    property_condition VARCHAR(40) NULL,
    furnishing_status VARCHAR(40) NULL,
    state_name VARCHAR(80) NOT NULL DEFAULT 'Andhra Pradesh',
    district VARCHAR(80) NOT NULL DEFAULT 'NTR',
    city VARCHAR(80) NOT NULL,
    locality VARCHAR(120) NOT NULL,
    full_address VARCHAR(500) NOT NULL,
    pin_code VARCHAR(12) NOT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    bedrooms INT NULL,
    bathrooms INT NULL,
    balconies INT NULL,
    floor_number INT NULL,
    total_floors INT NULL,
    parking VARCHAR(60) NULL,
    facing_direction VARCHAR(30) NULL,
    property_age VARCHAR(40) NULL,
    society_name VARCHAR(160) NULL,
    maintenance_charges DECIMAL(12, 2) NULL,
    monthly_rent DECIMAL(12, 2) NULL,
    security_deposit DECIMAL(15, 2) NULL,
    lease_duration_months INT NULL,
    available_from DATE NULL,
    lift_available BOOLEAN NOT NULL DEFAULT FALSE,
    water_supply VARCHAR(80) NULL,
    security_available BOOLEAN NOT NULL DEFAULT FALSE,
    survey_number VARCHAR(80) NULL,
    land_classification VARCHAR(80) NULL,
    road_access VARCHAR(80) NULL,
    road_width_ft DECIMAL(8, 2) NULL,
    land_use VARCHAR(80) NULL,
    boundary_details VARCHAR(255) NULL,
    nearby_infrastructure VARCHAR(500) NULL,
    nearby_schools VARCHAR(300) NULL,
    nearby_hospitals VARCHAR(300) NULL,
    nearby_transport VARCHAR(300) NULL,
    nearby_shopping VARCHAR(300) NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    archived BOOLEAN NOT NULL DEFAULT FALSE,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_properties_city_locality ON properties (city, locality);
CREATE INDEX idx_properties_category_tx ON properties (category, transaction_type, status);
CREATE INDEX idx_properties_agent ON properties (agent_id);
CREATE INDEX idx_properties_price ON properties (price);

CREATE TABLE IF NOT EXISTS property_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    image_url VARCHAR(600) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(80) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    is_cover BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_property_images_prop FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE INDEX idx_property_images_prop ON property_images (property_id);

CREATE TABLE IF NOT EXISTS property_amenities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    amenity_name VARCHAR(100) NOT NULL,
    CONSTRAINT fk_property_amenities_prop FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS property_measurements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL UNIQUE,
    display_unit VARCHAR(20) NOT NULL DEFAULT 'SQ_FT',
    carpet_area DECIMAL(12, 2) NULL,
    built_up_area DECIMAL(12, 2) NULL,
    super_built_up_area DECIMAL(12, 2) NULL,
    balcony_area DECIMAL(12, 2) NULL,
    plot_area DECIMAL(12, 2) NULL,
    plot_length DECIMAL(10, 2) NULL,
    plot_width DECIMAL(10, 2) NULL,
    normalized_sqft DECIMAL(14, 2) NULL,
    CONSTRAINT fk_property_measurements_prop FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS property_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    document_type VARCHAR(60) NOT NULL,
    document_name VARCHAR(160) NOT NULL,
    uploaded BOOLEAN NOT NULL DEFAULT FALSE,
    file_url VARCHAR(600) NULL,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'NOT_UPLOADED',
    verification_date TIMESTAMP NULL,
    verified_by VARCHAR(120) NULL,
    remarks VARCHAR(300) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_property_docs_prop FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE INDEX idx_property_docs_prop ON property_documents (property_id);

CREATE TABLE IF NOT EXISTS ownership_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL UNIQUE,
    ownership_history_available BOOLEAN NOT NULL DEFAULT FALSE,
    is_newly_developed BOOLEAN NOT NULL DEFAULT FALSE,
    previous_transfers_count INT NULL,
    previous_ownership_period VARCHAR(120) NULL,
    last_transfer_date DATE NULL,
    developer_name VARCHAR(160) NULL,
    land_ownership_info VARCHAR(255) NULL,
    title_status VARCHAR(120) NULL,
    approvals VARCHAR(255) NULL,
    documentary_verification_status VARCHAR(40) NOT NULL DEFAULT 'UNVERIFIED',
    current_ownership_status VARCHAR(40) NOT NULL DEFAULT 'UNVERIFIED',
    redacted_summary VARCHAR(500) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ownership_prop FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS property_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    previous_status VARCHAR(32) NULL,
    new_status VARCHAR(32) NOT NULL,
    changed_by_user_id BIGINT NULL,
    changed_by_role VARCHAR(32) NOT NULL,
    reason VARCHAR(300) NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_status_history_prop FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE CASCADE
);
