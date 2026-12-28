# EstateHub — Real Estate Property Management Platform

EstateHub is a production-style full-stack **Real Estate Property Management System** designed for buyers, tenants, property agents, and platform administrators, featuring realistic Vijayawada, Andhra Pradesh demonstration inventory, verified document workflows, site visit conflict locking, real-time notifications, and full administrative governance.

---

## Technology Stack

- **Frontend:** React 19, JavaScript (JSX), Vite 8, Tailwind CSS v4, React Router DOM, TanStack Query, React Hook Form + Zod, Axios, Lucide React, Leaflet + OpenStreetMap
- **Backend:** Java 21, Spring Boot 3.2.5 microservices, Spring Cloud Gateway, Netflix Eureka Service Discovery, Apache Kafka (`spring-kafka`), Spring Security + JWT + Google OAuth 2.0 + WebAuthn, Spring Data JPA / Hibernate, Bean Validation, Spring WebSocket, Spring Mail, Springdoc OpenAPI / Swagger
- **Database & Messaging:** MySQL 8+ (isolated Database-per-Service schemas) with Flyway migrations (H2 in MySQL compatibility mode for tests), Apache Kafka 3.7 (KRaft) for asynchronous notification events
- **Testing & Tooling:** JUnit 5, Mockito, Spring Boot Test (`MockMvc`), `@EmbeddedKafka`, Vitest + React Testing Library, Docker & Docker Compose

---

## System Architecture

```mermaid
flowchart LR
    UI["React SPA (5174)"] --> GW["API Gateway (9000)"]
    UI -. "WebSocket (/ws/notifications)" .-> GW
    GW -. "Service Lookup" .-> EUREKA["discovery-server / Eureka (8761)"]
    GW --> AUTH["auth-service (9001) -> wipro-db"]
    GW --> USER["user-service (9002) -> estatehub_users"]
    GW --> PROP["property-service (9003) -> estatehub_properties"]
    GW --> SEARCH["search-service (9004) -> estatehub_search"]
    GW --> ENQ["enquiry-service (9005) -> estatehub_enquiries"]
    GW --> VISIT["visit-service (9006) -> estatehub_visits"]
    GW --> NOTIF["notification-service (9007) -> estatehub_notifications"]
    SEARCH -- "REST /api/properties/search" --> PROP
    ENQ -- "Kafka (estatehub.notifications)" --> KAFKA["Apache Kafka (9092)"]
    VISIT -- "Kafka / REST Fallback" --> KAFKA
    KAFKA --> NOTIF
```

---

## Microservices Overview

| Service | Port | Owned Database | Core Responsibilities |
| :--- | :--- | :--- | :--- |
| `discovery-server` | `8761` | — | Netflix Eureka Service Discovery registry for all microservices |
| `api-gateway` | `9000` | — | Single entrypoint, CORS configuration, Eureka `lb://` path-based routing |
| `auth-service` | `9001` | `wipro-db` | Registration, BCrypt login, JWT + Refresh rotation, Google OAuth2, WebAuthn, email verify, password reset, admin user governance, audit logs, system settings |
| `user-service` | `9002` | `estatehub_users` | Customer profiles, Agent profiles, RERA verification, Saved Favourites, Property Comparison |
| `property-service` | `9003` | `estatehub_properties` | Property CRUD, image upload/serving, measurements, legal documents, ownership history, HomeFit 360, categories, admin approvals |
| `search-service` | `9004` | `estatehub_search` | Multi-criteria search & sorting proxy to `property-service` via Eureka + search analytics logs |
| `enquiry-service` | `9005` | `estatehub_enquiries` | Idempotent customer enquiries, agent responses, status tracking, Kafka notification publisher |
| `visit-service` | `9006` | `estatehub_visits` | Weekly agent availability, slot calculation, atomic conflict-locked visit booking, rescheduling, cancellation, Kafka/REST alerts |
| `notification-service` | `9007` | `estatehub_notifications` | Kafka consumer (`estatehub.notifications`), in-app notifications, optional SMTP mail alerts, WebSocket push (`/ws/notifications`) |

---

## Demo Login Credentials (Pre-Seeded)

| Role | Email | Password | Portal Route |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@estatehub.example.com` | `Customer@1234` | `/customer/dashboard` |
| **Agent** | `ramesh.agent@estatehub.example.com` | `Agent@1234` | `/agent/dashboard` |
| **Admin** | `admin@estatehub.example.com` | `Admin@1234` | `/admin/dashboard` |

> **Note:** Demo accounts are seeded idempotently on `auth-service` startup via `DemoAccountSeeder` (`DEMO_SEED_ENABLED=true`). Seeded Vijayawada properties (`EH-1001` through `EH-1008`) and verified agents match real demonstration states without fabricated government approvals.

---

## Quick Start

### Option A — Local Development (Windows / PowerShell + Local MySQL 8+)

1. Configure MySQL schemas:
   ```powershell
   mysql -u root -p < database\init\01-create-databases.sql
   ```
2. Copy `.env.example` to `backend\.env` (and set `DB_PASSWORD`, optional `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and mail credentials).
   > **Important:** Use `AUTH_SERVICE_PORT=9001` in `backend/.env` rather than `SERVER_PORT=...` so every microservice starts on its dedicated port (`9000`–`9007`).
3. Build & test all backend modules:
   ```powershell
   cd backend
   .\mvnw.cmd test
   .\mvnw.cmd package -DskipTests
   ```
4. Start all backend services (`8761` + `9000`–`9007`) and start the frontend (`5174`):
   ```powershell
   .\start-backend.ps1
   cd frontend
   npm install
   npm run dev
   ```
5. Open **http://localhost:5174** in your browser (Eureka dashboard: **http://localhost:8761**).

### Option B — Full Stack via Docker Compose

```powershell
copy .env.example .env
docker compose up --build
```

- **Frontend:** `http://localhost:5174`
- **API Gateway:** `http://localhost:9000`
- **Eureka Service Discovery:** `http://localhost:8761`
- **Apache Kafka Broker:** `localhost:9092` (topic: `estatehub.notifications`)
- **Swagger UIs:** `http://localhost:<service-port>/swagger-ui.html` (e.g. `9003`, `9006`, `9007`)

---

## Verified End-to-End Case Study (Vijayawada 2BHK Apartment)

1. Open `/` or `/search` and filter **City = Vijayawada**, **Category = Apartment**, **Transaction = Buy**, **Bedrooms = 2 BHK**, **Budget = ₹30 Lakh – ₹60 Lakh**.
2. Open **EH-1001 (`Skyline Residency 2BHK Apartment in Benz Circle`)** and inspect photographs, Carpet/Built-up/Super Built-up measurements (`SQ_FT`), Ownership History, Legal Documents verification statuses + disclaimer, and interactive OpenStreetMap map.
3. Sign in as Customer (`customer@estatehub.example.com`), click **Save**, **Compare**, **Send Enquiry**, and **Schedule Site Visit** -> pick an available slot -> submit.
4. Sign in as Agent (`ramesh.agent@estatehub.example.com`), open `/agent/visits`, review the requested tour, and click **Confirm Visit**.
5. Customer checks `/customer/visits` and `/customer/notifications` to see `CONFIRMED` status and notification confirmation.
6. Sign in as Admin (`admin@estatehub.example.com`) at `/admin/dashboard` to inspect platform analytics, pending approvals, enquiries, visits, categories, audit logs, and system settings.

---

## Additional Documentation

- [Architecture Guide](docs/architecture.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Setup Guide](docs/setup-guide.md)
- [User Guide](docs/user-guide.md)
