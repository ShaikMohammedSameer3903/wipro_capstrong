CREATE TABLE IF NOT EXISTS property_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(80) NOT NULL,
    description VARCHAR(255) NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO property_categories (code, name, description, display_order, is_active) VALUES
    ('APARTMENT', 'Apartment', 'Multi-storey residential flats and gated society apartments', 1, TRUE),
    ('INDEPENDENT_HOUSE', 'Independent House', 'Standalone residential homes and duplex houses', 2, TRUE),
    ('VILLA', 'Villa', 'Luxury gated community villas and triplex residences', 3, TRUE),
    ('RESIDENTIAL_PLOT', 'Residential Plot', 'DTCP / CRDA approved residential plots for construction', 4, TRUE),
    ('COMMERCIAL_PROPERTY', 'Commercial Property', 'Offices, retail showrooms, and commercial spaces', 5, TRUE),
    ('AGRICULTURAL_LAND', 'Agricultural Land', 'Cultivable farm land and agricultural acreage', 6, TRUE);
