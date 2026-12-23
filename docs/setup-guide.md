# EstateHub — Developer & Evaluator Setup Guide

## Prerequisites

- **Java 21+**
- **Maven Wrapper** (included in `backend/mvnw.cmd`)
- **Node.js 20+** and **npm**
- **MySQL 8.0+** (or **Docker Desktop**)

---

## Running Locally Without Docker

### Step 1: Initialize MySQL Databases
Run the initialization SQL script once:
```powershell
mysql -u root -p < database\init\01-create-databases.sql
```

### Step 2: Configure Environment Variables
1. Copy `.env.example` to `backend\.env`.
2. Fill in `DB_USERNAME` and `DB_PASSWORD`.
3. Note: Keep `SERVER_PORT` unset in `backend\.env` when running multiple microservices on the same host (use `AUTH_SERVICE_PORT=8082` instead, or pass `--server.port=<port>` on launch).

### Step 3: Build & Verify Backend
```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd package -DskipTests
```

### Step 4: Launch Microservices
Start each packaged JAR with its assigned port (`8082`–`8088`, plus `api-gateway` on `8080`):
- `java -jar auth-service\target\auth-service-1.0.0-SNAPSHOT.jar --server.port=8082`
- `java -jar user-service\target\user-service-1.0.0-SNAPSHOT.jar --server.port=8083`
- `java -jar property-service\target\property-service-1.0.0-SNAPSHOT.jar --server.port=8084`
- `java -jar search-service\target\search-service-1.0.0-SNAPSHOT.jar --server.port=8085`
- `java -jar enquiry-service\target\enquiry-service-1.0.0-SNAPSHOT.jar --server.port=8086`
- `java -jar visit-service\target\visit-service-1.0.0-SNAPSHOT.jar --server.port=8087`
- `java -jar notification-service\target\notification-service-1.0.0-SNAPSHOT.jar --server.port=8088`
- `java -jar api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar --server.port=8080`

### Step 5: Launch Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**.

---

## Enabling Google OAuth 2.0 & Email Notifications (Optional)

1. In Google Cloud Console, create an OAuth 2.0 Web Client ID with redirect URI:
   `http://localhost:8080/login/oauth2/code/google`
2. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend\.env`.
3. To send real SMTP emails via Gmail App Password, set `MAIL_USERNAME`, `MAIL_PASSWORD`, and `MAIL_NOTIFICATIONS_ENABLED=true`.
