# Feature Specification: Stage 1 — Security Hardening

**Feature Branch:** `001-stage1-security-hardening`  
**Status:** Draft (Pending Review)  
**Project:** Wipro Auth Portal

---

## 1. Overview
Harden the existing authentication and optional WebAuthn passkey flows by eliminating client-trusted session restoration, securing passkey enrollment endpoints with server-side `HttpSession` authorization, and preventing account enumeration in forgot-password recovery—without breaking existing email/password login, registration, passkey login, or logout.

---

## 2. Requirements

### FR-1: Server-Side Session Verification (`GET /api/auth/me`)
- **Backend:** Add `GET /api/auth/me` in `AuthController`.
  - If a valid `HttpSession` exists with `AUTH_USER_ID`, return `200 OK` with `{ id, username, email, biometricEnrolled }`.
  - If no session or `AUTH_USER_ID` exists, return `401 Unauthorized` with `{ message: "Not authenticated." }`.
- **Frontend:** Update `AuthPage.jsx` to verify the session via `GET /api/auth/me` (`credentials: 'include'`) on mount instead of trusting `sessionStorage` alone. Clear `sessionStorage` if `/api/auth/me` returns `401`.

### FR-2: Authenticated WebAuthn Enrollment (`/api/auth/webauthn/register/**`)
- **Registration Flow:** Successful registration clears form state and proceeds to **Sign In** without creating an authenticated `HttpSession`. Optional passkey enrollment is offered after authentication through **Dashboard Security Settings**.
- **Backend:** Both `POST /api/auth/webauthn/register/options` and `POST /api/auth/webauthn/register/verify` MUST require an authenticated `HttpSession` (`AUTH_USER_ID`).
  - Derive the target `userId` exclusively from `session.getAttribute("AUTH_USER_ID")`, ignoring any client-supplied `email`.
  - Bind challenges to `(userId, "register")` with 120-second expiration and single-use consumption.
  - Return `401 Unauthorized` if unauthenticated.
- **Frontend:** Pass `credentials: 'include'` on `/webauthn/register/options` and `/webauthn/register/verify` in `webauthn.js`.

### FR-3: Generic Forgot-Password Response (Anti-Enumeration)
- **Backend:** Update `PasswordResetService.sendResetOtp(rawEmail)` so that when `userOpt.isEmpty()`, it returns `200 OK` with the same generic message (`"If an account exists for this email, a 6-digit OTP has been sent."`) instead of `404 Not Found`.
- **Security:** Never expose whether an email is registered, and never log OTPs, passwords, or session IDs.

### FR-4: Automated Security Tests
- Add JUnit 5 tests covering:
  - `GET /api/auth/me` (authenticated `200`, missing session `401`, expired session `401`).
  - `POST /api/auth/webauthn/register/options` & `/verify` (missing/expired session `401`, cross-account enrollment attempt blocked, expired/reused challenge rejected, valid authenticated enrollment `200`).
  - `POST /api/auth/forgot-password` (registered vs unregistered email returns identical `200` status and generic message).

---

## 3. Security Implications & Review Notes
1. **Stale `sessionStorage`:** Previously, a user could remain "logged in" on the frontend even after backend restart or `HttpSession` expiry. `GET /api/auth/me` eliminates this.
2. **Passkey Enrollment IDOR:** Previously, anyone could call `/webauthn/register/options` with another user's email. Requiring `HttpSession` prevents unauthorized passkey enrollment.
3. **Account Enumeration:** Returning `404` on `/forgot-password` allowed attackers to probe registered emails. A generic `200 OK` response closes this leak.
