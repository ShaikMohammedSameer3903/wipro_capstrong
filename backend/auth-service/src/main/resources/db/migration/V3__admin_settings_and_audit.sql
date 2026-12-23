CREATE TABLE IF NOT EXISTS system_settings (
    id BIGINT PRIMARY KEY,
    site_name VARCHAR(120) NOT NULL,
    support_email VARCHAR(160) NOT NULL,
    require_property_approval BOOLEAN NOT NULL DEFAULT TRUE,
    max_images_per_property INT NOT NULL DEFAULT 10,
    allow_agent_registration BOOLEAN NOT NULL DEFAULT TRUE,
    maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO system_settings (
    id, site_name, support_email, require_property_approval,
    max_images_per_property, allow_agent_registration, maintenance_mode
) VALUES (
    1, 'EstateHub — Real Estate Property Management', 'support@estatehub.example.com',
    TRUE, 10, TRUE, FALSE
);
