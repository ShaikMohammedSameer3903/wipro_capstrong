# EstateHub — API Documentation

All client requests flow through **API Gateway (`http://localhost:8080`)**. Interactive **Swagger UI** is available on each microservice at `http://localhost:<port>/swagger-ui.html`.

---

## 1. Authentication (`/api/auth/**` — `8082`)

| Method | Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register Customer or Agent account |
| `POST` | `/api/auth/login` | Public | Authenticate & issue JWT + Refresh token |
| `POST` | `/api/auth/logout` | Public | Revoke refresh session & clear cookies |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh token and issue new access JWT |
| `POST` | `/api/auth/forgot-password` | Public | Trigger password reset email/token |
| `POST` | `/api/auth/reset-password` | Public | Complete password reset |
| `GET` | `/api/auth/verify-email` | Public | Verify email token |
| `GET` | `/api/auth/oauth2/status` | Public | Check Google OAuth configuration & auth path |
| `GET` | `/api/auth/admin/users` | `ADMIN` | List all registered accounts |
| `PUT` | `/api/auth/admin/users/{id}/status` | `ADMIN` | Suspend or reactivate account |
| `GET` | `/api/auth/admin/audit-logs` | `ADMIN` | View security & admin audit events |
| `GET`/`PUT` | `/api/auth/admin/settings` | `ADMIN` | Read/update global platform settings |

## 2. Users & Agents (`/api/users/**`, `/api/agents/**` — `8083`)

| Method | Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET`/`PUT` | `/api/users/me` | Authenticated | View/update customer profile |
| `GET`/`PUT` | `/api/users/me/agent` | `AGENT`/`ADMIN` | View/update agent profile & verification submission |
| `GET`/`POST`/`DELETE` | `/api/users/favourites` | Authenticated | Manage saved property favourites |
| `GET`/`POST`/`DELETE` | `/api/users/comparisons` | Authenticated | Manage up to 4 side-by-side comparisons |
| `GET` | `/api/agents`, `/api/agents/{id}` | Public | Browse verified agents directory |
| `GET`/`PUT` | `/api/admin/agents`, `/api/admin/agents/{id}/verify` | `ADMIN` | Admin agent verification & status control |

## 3. Properties & Search (`/api/properties/**`, `/api/search/**` — `8084`, `8085`)

| Method | Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/search` | Public | Filtered, sorted, paginated property search |
| `GET` | `/api/properties`, `/api/properties/{id}` | Public | Active listings & full 8-section property details |
| `GET` | `/api/categories` | Public | Active property categories |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/properties/my`, `/api/properties`, `/api/properties/{id}` | `AGENT`/`ADMIN` | Agent CRUD & status management |
| `POST` | `/api/properties/{id}/images` | `AGENT`/`ADMIN` | Multipart upload (JPEG/PNG/WebP <= 5 MB) |
| `GET` | `/api/admin/properties`, `/pending`, `/analytics` | `ADMIN` | Admin inventory, pending queue & analytics |
| `PUT` | `/api/admin/properties/{id}/approve`, `/reject` | `ADMIN` | Listing moderation & document verification |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/admin/categories/**` | `ADMIN` | Manage platform property categories |

## 4. Enquiries, Site Visits & Notifications (`8086`, `8087`, `8088`)

| Method | Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` / `GET` | `/api/enquiries`, `/api/enquiries/my` | Authenticated | Submit idempotent enquiry & view history |
| `GET` / `PUT` / `POST` | `/api/agent/enquiries`, `/api/enquiries/{id}/status`, `/responses` | `AGENT`/`ADMIN` | Manage assigned enquiries & replies |
| `GET` | `/api/visits/slots` | Public | Check open appointment slots for date/agent/property |
| `POST` / `GET` | `/api/visits`, `/api/visits/my` | Authenticated | Book site visit & view upcoming visits |
| `PUT` | `/api/visits/{id}/status`, `/reschedule`, `/cancel` | Owner/Agent/Admin | Confirm/reject/reschedule/cancel site visit |
| `GET`/`PUT` | `/api/agent/availability` | `AGENT`/`ADMIN` | Weekly working hours & slot duration |
| `GET`/`PUT` | `/api/notifications/my`, `/unread-count`, `/{id}/read`, `/read-all` | Authenticated | View & acknowledge notifications |
| `WS` | `/ws/notifications?token=<JWT>` | Authenticated | Live real-time WebSocket notification push |
| `GET` | `/api/admin/enquiries`, `/api/admin/visits`, `/api/admin/notifications` | `ADMIN` | Platform-wide operational monitoring |
