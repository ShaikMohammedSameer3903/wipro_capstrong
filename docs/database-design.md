# EstateHub — Database Design

EstateHub uses **MySQL 8+** with strict **Database-per-Service** isolation managed via **Flyway** migrations (`src/main/resources/db/migration`).

---

## 1. Schema Inventory

| Service | Schema Name | Tables |
| :--- | :--- | :--- |
| `auth-service` | `wipro-db` | `users`, `roles`, `user_roles`, `refresh_tokens`, `email_verification_tokens`, `password_reset_tokens`, `password_reset_otps`, `user_devices`, `webauthn_credentials`, `auth_security_events`, `system_settings` |
| `user-service` | `estatehub_users` | `customer_profiles`, `agent_profiles`, `property_favourites`, `property_comparisons` |
| `property-service` | `estatehub_properties` | `properties`, `property_images`, `property_amenities`, `property_measurements`, `property_documents`, `ownership_records`, `property_status_history`, `property_categories` |
| `search-service` | `estatehub_search` | `search_queries` |
| `enquiry-service` | `estatehub_enquiries` | `enquiries`, `enquiry_responses` |
| `visit-service` | `estatehub_visits` | `agent_availability`, `visit_appointments` |
| `notification-service` | `estatehub_notifications` | `notifications` |

---

## 2. Core Design Principles Applied

1. **Monetary Precision (`DECIMAL(15,2)`):** All property prices, rents, deposits, and maintenance charges use fixed-point `DECIMAL`, never floating-point types.
2. **Unit-Safe Measurements:** `property_measurements` preserves the owner's entered unit (`SQ_FT`, `SQ_YARDS`, `SQ_METRES`, `ACRES`, `CENTS`) in `display_unit` while storing `normalized_sqft` for consistent backend filtering/sorting—without fabricating missing values.
3. **Separate Ownership History (`ownership_records`):** Historical ownership metadata is stored separately from `users`, preventing fake user accounts and preserving privacy/redaction.
4. **Atomic Slot Locking (`visit_appointments`):**
   - `active_agent_slot_lock` (`UNIQUE`) = `<agentId>|<date>|<slotStart>` for active bookings (`REQUESTED`, `CONFIRMED`, `RESCHEDULED`), cleared to `NULL` on closure (`CANCELLED`, `REJECTED`, `COMPLETED`).
   - `active_property_slot_lock` (`UNIQUE`) prevents conflicting double-bookings on the same property at the same time.
5. **Auditability & Soft Archival:** `properties` uses `archived` flags and `property_status_history`; `auth-service` records authentication and admin governance actions in `auth_security_events`.
