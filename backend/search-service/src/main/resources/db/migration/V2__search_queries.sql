CREATE TABLE IF NOT EXISTS search_queries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    city VARCHAR(80),
    locality VARCHAR(120),
    transaction_type VARCHAR(20),
    category VARCHAR(40),
    bedrooms INT,
    min_price DECIMAL(15, 2),
    max_price DECIMAL(15, 2),
    results_count BIGINT NOT NULL DEFAULT 0,
    searched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
