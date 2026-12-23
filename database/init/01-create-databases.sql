-- ==============================================================================
-- EstateHub — MySQL 8 Database Initialization Script
-- Creates an isolated database for each microservice (Database-per-Service).
-- Note: `wipro-db` is preserved for the existing auth-service setup.
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `wipro-db`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_auth`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_users`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_properties`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_search`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_enquiries`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_visits`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `estatehub_notifications`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
