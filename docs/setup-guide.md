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
1. Copy `backend\.env.example` to `backend\.env`.
2. Fill in `DB_USERNAME` and `DB_PASSWORD`.
3. Note: Keep `SERVER_PORT` unset in `backend\.env` when running multiple microservices on the same host (each service uses its dedicated port: `8761`, `9000`–`9007`).

### Step 3: Build & Verify Backend
```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd package -DskipTests
```

### Step 4: Launch Microservices
Run the helper script from the repository root (starts `discovery-server` on `8761` + all 8 services on `9000`–`9007`):
```powershell
cd ..
.\start-backend.ps1
```
*(Or launch individual JARs: `discovery-server` `:8761`, `auth-service` `:9001`, `user-service` `:9002`, `property-service` `:9003`, `search-service` `:9004`, `enquiry-service` `:9005`, `visit-service` `:9006`, `notification-service` `:9007`, `api-gateway` `:9000`.)*

### Step 5: Launch Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5174** (Eureka Registry: **http://localhost:8761**).

---

## Enabling Google OAuth 2.0 & Email Notifications (Optional)

1. In Google Cloud Console, create an OAuth 2.0 Web Client ID with redirect URI:
   `http://localhost:9000/login/oauth2/code/google`
2. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend\.env`.
3. To send real SMTP emails via Gmail App Password, set `MAIL_USERNAME`, `MAIL_PASSWORD`, and `MAIL_NOTIFICATIONS_ENABLED=true`.
