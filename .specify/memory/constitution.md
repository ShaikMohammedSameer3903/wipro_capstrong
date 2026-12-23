# Engineering Constitution — Wipro Auth Portal

This constitution defines the non-negotiable engineering, security, and quality standards for the **Wipro Auth Portal** (`React 19 + Vite` frontend, `Spring Boot 3.2.5 + Java 21 + MySQL` backend). All features, refactors, and reviews must adhere to these principles.

---

## 1. Clean Architecture & Modular Design
- **Separation of Concerns:** Keep presentation (`frontend/src/components/`), design tokens (`frontend/src/styles/tokens.css`), client utilities (`frontend/src/utils/`), REST controllers (`com.wipro.auth.controller`), security/domain services (`com.wipro.auth.security`, `com.wipro.auth.service`), repositories (`com.wipro.auth.repository`), and JPA entities (`com.wipro.auth.model`) strictly decoupled.
- **No Duplication:** Shared logic (such as `evaluatePassword` in `passwordValidation.js`, `PasswordValidator` on the backend, and `PasswordEyeIcon.jsx`) must live in one canonical module and be reused across Registration, Sign In, Forgot Password, and Security Settings.
- **Backward Compatibility:** Never break existing login, registration, password reset, or database contracts when adding new capabilities.

## 2. Secure Coding & Authentication
- **Password Policy:** Enforce the 5-rule strong password policy (6+ characters, uppercase, lowercase, digit, special character) on **both** frontend and backend for every new password (Registration and Reset Password). Never apply new-password strength rules to existing login passwords.
- **Credential Storage:** Hash all passwords and OTPs with `BCryptPasswordEncoder`. Never store or log plain-text passwords, OTPs, or reset tokens.
- **Optional WebAuthn / Passkeys:** Biometric/platform authenticators (Windows Hello, Touch ID, Face ID, Android biometrics) are **optional** and must never block normal email/password login. Store only credential IDs, SPKI public keys, algorithm, and sign counts—never biometric images or private keys.
- **Server-Side Verification:** Validate WebAuthn challenges (single-use, short-lived), `clientDataJSON` (`type`, `challenge`, `origin`), `rpIdHash`, user-presence flags, credential ownership, and cryptographic signatures (`ES256`/`RS256`) on the backend.
- **Session & Authorization:** Establish HTTP-only `HttpSession` on authentication, invalidate on `/api/auth/logout`, and derive user identity strictly from the authenticated server-side session—never from client-supplied query parameters.
- **FingerprintJS:** Use `@fingerprintjs/fingerprintjs` strictly as a supplementary device-recognition and rate-limiting signal, never as proof of identity or a replacement for password/OTP/WebAuthn verification.

## 3. Maintainable & Reusable Code
- **Small, Focused Units:** Keep functions and components single-purpose with shallow nesting and early returns.
- **Centralized Tokens:** All colors, fonts, radii, and dimensions must reference CSS custom properties in `frontend/src/styles/tokens.css` so themes can be changed without touching authentication logic.

## 4. React Frontend Standards
- **Independent Form States:** Registration, Sign In, Forgot Password, and Security Settings must maintain isolated state and validation; clear sensitive fields and errors on success or mode switch.
- **Accessible UI:** Use semantic HTML, `<label htmlFor>`, `aria-label`, `aria-invalid`, `role="alert"` / `role="status"`, and keyboard-accessible controls.
- **Friendly Error Handling:** Never expose raw browser `DOMException` strings or specification URLs; map WebAuthn and network errors to clear, actionable messages.

## 5. Backend API Design & Validation
- **Consistent HTTP Semantics:** Use `200`/`201` for success, `400` for validation errors, `401` for unauthenticated/invalid credentials, `404` for missing resources, `409` for duplicate email/username conflicts, and `429` for rate-limited requests.
- **Input Validation:** Validate and trim inputs on the server before persistence or authentication.

## 6. Database Design & Optimization
- **Schema Integrity:** Use JPA entities with explicit table/column names, unique constraints (e.g., `(user_id, visitor_id)`, `credential_id`), and indexes on foreign keys and lookup columns (`user_id`, `visitor_id`, `created_at`).
- **Parameterized Queries:** Use Spring Data JPA repositories exclusively; never concatenate raw SQL strings.

## 7. Error Handling & Logging
- **Zero Secret Leakage:** Never log passwords, OTPs, or session identifiers.
- **Graceful Degradation:** If FingerprintJS or WebAuthn is unavailable or blocked, fail gracefully without breaking email/password authentication.

## 8. Testing Standards
- **Frontend:** `npm run lint` (`eslint .`) and `npm run build` (`vite build`) must pass with 0 errors after every change.
- **Backend:** Compile against Java 21 (`--release 21`) and verify registration, login, password reset, passkey enrollment/management, and authorization checks.

## 9. Performance & Scalability
- **Singleton Initialization:** Initialize FingerprintJS once per session and cache `visitorId` in memory.
- **Bounded State:** Use expiring windows for rate limiting and short-lived challenges.

## 10. Documentation & Code Reviews
- **Accuracy:** Document only verified files, endpoints, and test results. Keep `.env.example` and configuration templates up to date without committing real secrets.
