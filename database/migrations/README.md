# Database Migrations Overview

EstateHub follows the **Database-per-Service** pattern in MySQL 8 using **Flyway**.

Each backend microservice manages its own versioned SQL migrations inside its module:

- `backend/auth-service/src/main/resources/db/migration/`
- `backend/user-service/src/main/resources/db/migration/`
- `backend/property-service/src/main/resources/db/migration/`
- `backend/search-service/src/main/resources/db/migration/`
- `backend/enquiry-service/src/main/resources/db/migration/`
- `backend/visit-service/src/main/resources/db/migration/`
- `backend/notification-service/src/main/resources/db/migration/`

Schema migrations for users, roles, properties, measurements, documents, ownership records, enquiries, site visits, and notifications are added incrementally in Phases 3–8.
