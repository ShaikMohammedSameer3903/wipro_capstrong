CREATE TABLE IF NOT EXISTS customer_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL,
    phone VARCHAR(20) NULL,
    preferred_city VARCHAR(80) NULL DEFAULT 'Vijayawada',
    preferred_locality VARCHAR(120) NULL,
    profile_image_url VARCHAR(500) NULL,
    account_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agent_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL,
    phone VARCHAR(20) NULL,
    agency_name VARCHAR(160) NULL,
    rera_registration_number VARCHAR(80) NULL,
    experience_years INT NOT NULL DEFAULT 0,
    city VARCHAR(80) NOT NULL DEFAULT 'Vijayawada',
    primary_locality VARCHAR(120) NULL,
    bio VARCHAR(600) NULL,
    profile_image_url VARCHAR(500) NULL,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    verification_document_url VARCHAR(500) NULL,
    account_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS property_favourites (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    property_id BIGINT NOT NULL,
    property_code VARCHAR(32) NOT NULL,
    property_title VARCHAR(200) NOT NULL,
    category VARCHAR(40) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL,
    price DECIMAL(15, 2) NOT NULL,
    city VARCHAR(80) NOT NULL,
    locality VARCHAR(120) NOT NULL,
    cover_image_url VARCHAR(600) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_fav_user_prop UNIQUE (user_id, property_id)
);

CREATE TABLE IF NOT EXISTS property_comparisons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    property_id BIGINT NOT NULL,
    property_code VARCHAR(32) NOT NULL,
    property_title VARCHAR(200) NOT NULL,
    category VARCHAR(40) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL,
    price DECIMAL(15, 2) NOT NULL,
    city VARCHAR(80) NOT NULL,
    locality VARCHAR(120) NOT NULL,
    bedrooms INT NULL,
    bathrooms INT NULL,
    area_display VARCHAR(60) NULL,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    cover_image_url VARCHAR(600) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cmp_user_prop UNIQUE (user_id, property_id)
);
