package com.wipro.auth.controller;

import com.wipro.auth.dto.UserProfileDto;
import com.wipro.auth.model.Role;
import com.wipro.auth.model.User;
import com.wipro.auth.model.WebAuthnCredential;
import com.wipro.auth.repository.RoleRepository;
import com.wipro.auth.repository.UserRepository;
import com.wipro.auth.repository.WebAuthnCredentialRepository;
import com.wipro.auth.security.DeviceSecurityService;
import com.wipro.auth.security.GoogleOAuth2Service;
import com.wipro.auth.security.JwtAuthenticationFilter;
import com.wipro.auth.security.JwtService;
import com.wipro.auth.security.PasswordValidator;
import com.wipro.auth.security.WebAuthnService;
import com.wipro.auth.service.EmailVerificationService;
import com.wipro.auth.service.PasswordResetService;
import com.wipro.auth.service.RefreshTokenService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String SESSION_USER_ID = "AUTH_USER_ID";
    private static final String SESSION_USER_EMAIL = "AUTH_USER_EMAIL";
    private static final String REFRESH_COOKIE_NAME = "eh_refresh_token";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final PasswordResetService passwordResetService;
    private final EmailVerificationService emailVerificationService;
    private final DeviceSecurityService deviceSecurityService;
    private final WebAuthnService webAuthnService;
    private final WebAuthnCredentialRepository credentialRepository;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final GoogleOAuth2Service googleOAuth2Service;
    private final boolean cookieSecure;
    private final String googleClientId;

    public AuthController(
            UserRepository userRepository,
            RoleRepository roleRepository,
            BCryptPasswordEncoder passwordEncoder,
            PasswordResetService passwordResetService,
            EmailVerificationService emailVerificationService,
            DeviceSecurityService deviceSecurityService,
            WebAuthnService webAuthnService,
            WebAuthnCredentialRepository credentialRepository,
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            GoogleOAuth2Service googleOAuth2Service,
            @Value("${estatehub.security.cookie-secure:false}") boolean cookieSecure,
            @Value("${spring.security.oauth2.client.registration.google.client-id:unconfigured-google-client-id}") String googleClientId
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordResetService = passwordResetService;
        this.emailVerificationService = emailVerificationService;
        this.deviceSecurityService = deviceSecurityService;
        this.webAuthnService = webAuthnService;
        this.credentialRepository = credentialRepository;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.googleOAuth2Service = googleOAuth2Service;
        this.cookieSecure = cookieSecure;
        this.googleClientId = googleClientId;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        String username = request.username() != null ? request.username().trim() : "";
        String email = request.email() != null ? request.email().trim().toLowerCase(Locale.ROOT) : "";

        if (username.isBlank() || email.isBlank() || request.password() == null || request.password().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Full name, email, and password are required."));
        }

        List<String> passwordErrors = PasswordValidator.validate(request.password());
        if (!passwordErrors.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", passwordErrors.get(0),
                    "errors", passwordErrors
            ));
        }

        if (request.confirmPassword() != null && !request.password().equals(request.confirmPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match."));
        }

        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "Username is already taken."));
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account with this email already exists. Please sign in."));
        }

        // Only allow self-registration as CUSTOMER or AGENT (never ADMIN)
        String requestedRole = "AGENT".equalsIgnoreCase(request.role()) ? "AGENT" : "CUSTOMER";
        Role role = roleRepository.findByName(requestedRole)
                .orElseGet(() -> roleRepository.save(new Role(requestedRole)));

        User user = new User(username, email, passwordEncoder.encode(request.password()));
        if (request.phone() != null && !request.phone().isBlank()) {
            user.setPhone(request.phone().trim());
        }
        user.setBiometricEnrolled(false);
        user.setAccountStatus("ACTIVE");
        user.setEmailVerified(false);
        user.setOauthProvider("LOCAL");
        user.setRoles(new java.util.HashSet<>(Set.of(role)));

        User saved = userRepository.save(user);
        deviceSecurityService.recordRegistration(saved.getId(), saved.getEmail(), request.visitorId(), null);
        EmailVerificationService.VerificationSendResult verificationResult =
                emailVerificationService.sendVerificationEmail(saved);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", verificationResult.emailSent()
                ? "Account created successfully. Please check your email inbox to verify your address."
                : "Account created successfully. Complete email verification using the verification link.");
        body.put("emailVerificationRequired", true);
        body.put("emailSent", verificationResult.emailSent());
        if (!verificationResult.emailSent() && verificationResult.verificationUrl() != null) {
            body.put("verificationUrl", verificationResult.verificationUrl());
        }
        body.put("user", UserProfileDto.from(saved));

        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        String rateKey = resolveRateLimitKey(request.visitorId(), httpRequest);
        if (deviceSecurityService.isBlocked(rateKey)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many failed login attempts. Please try again in a few minutes."));
        }

        if (request.email() == null || request.email().isBlank()
                || request.password() == null || request.password().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required."));
        }

        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (userOpt.isEmpty()) {
            deviceSecurityService.recordLoginFailure(null, normalizedEmail, rateKey, "Invalid credentials");
            // Generic response avoids account enumeration
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password."));
        }

        User user = userOpt.get();
        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "This account is suspended or inactive. Contact support."));
        }

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            deviceSecurityService.recordLoginFailure(user.getId(), user.getEmail(), rateKey, "Invalid credentials");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password."));
        }

        String riskLevel = deviceSecurityService.recordLoginSuccess(
                user.getId(), user.getEmail(), rateKey, httpRequest.getHeader("User-Agent")
        );

        return issueAuthenticatedResponse(user, riskLevel, httpRequest, httpResponse, "Login successful");
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refresh(
            @RequestBody(required = false) RefreshRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        String rawRefreshToken = resolveRefreshToken(request, httpRequest);
        Optional<RefreshTokenService.RotationResult> rotatedOpt =
                refreshTokenService.rotateRefreshToken(rawRefreshToken);

        if (rotatedOpt.isEmpty()) {
            clearAuthCookies(httpResponse);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Session expired or invalid refresh token. Please sign in again."));
        }

        RefreshTokenService.RotationResult rotated = rotatedOpt.get();
        User user = rotated.user();
        String newAccessToken = jwtService.generateAccessToken(user);
        setAuthCookies(httpResponse, newAccessToken, rotated.newRefreshToken());

        return ResponseEntity.ok(Map.of(
                "message", "Token refreshed successfully",
                "accessToken", newAccessToken,
                "tokenType", "Bearer",
                "expiresInSeconds", jwtService.getAccessExpirationSeconds(),
                "user", UserProfileDto.from(user)
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(
            @RequestBody(required = false) RefreshRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        String rawRefreshToken = resolveRefreshToken(request, httpRequest);
        refreshTokenService.revokeToken(rawRefreshToken);
        clearAuthCookies(httpResponse);

        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.ok(Map.of("message", "Signed out successfully."));
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(Authentication authentication) {
        User user = extractAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(UserProfileDto.from(user));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<Map<String, Object>> verifyEmail(@RequestBody VerifyEmailRequest request) {
        boolean verified = emailVerificationService.verifyToken(request.token());
        if (!verified) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid or expired email verification link."));
        }
        return ResponseEntity.ok(Map.of("message", "Email address verified successfully."));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<Map<String, Object>> resendVerification(Authentication authentication) {
        User user = extractAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        if (user.isEmailVerified()) {
            return ResponseEntity.ok(Map.of(
                    "message", "Your email address is already verified.",
                    "alreadyVerified", true
            ));
        }
        EmailVerificationService.VerificationSendResult result = emailVerificationService.sendVerificationEmail(user);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", result.emailSent()
                ? "Verification email sent to " + user.getEmail() + "."
                : "Verification link generated (SMTP is not configured on this environment).");
        body.put("emailSent", result.emailSent());
        if (!result.emailSent() && result.verificationUrl() != null) {
            body.put("verificationUrl", result.verificationUrl());
        }
        return ResponseEntity.ok(body);
    }

    @PostMapping("/resend-verification-public")
    public ResponseEntity<Map<String, Object>> resendVerificationPublic(@RequestBody WebAuthnEmailRequest request) {
        String email = request != null && request.email() != null
                ? request.email().trim().toLowerCase(Locale.ROOT)
                : "";
        if (email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email address is required."));
        }

        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(email);
        if (userOpt.isEmpty() || userOpt.get().isEmailVerified()) {
            return ResponseEntity.ok(Map.of(
                    "message", "If an unverified account exists for that email address, a verification email has been sent."
            ));
        }

        EmailVerificationService.VerificationSendResult result =
                emailVerificationService.sendVerificationEmail(userOpt.get());
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", result.emailSent()
                ? "Verification email sent. Check your inbox."
                : "Verification link generated (SMTP not configured on this environment).");
        body.put("emailSent", result.emailSent());
        if (!result.emailSent() && result.verificationUrl() != null) {
            body.put("verificationUrl", result.verificationUrl());
        }
        return ResponseEntity.ok(body);
    }

    @GetMapping("/oauth2/status")
    public ResponseEntity<Map<String, Object>> googleOAuthStatus() {
        boolean configured = googleClientId != null
                && !googleClientId.isBlank()
                && !googleClientId.startsWith("unconfigured")
                && !googleClientId.startsWith("your-google-oauth-client-id");
        return ResponseEntity.ok(Map.of(
                "googleConfigured", configured,
                "authorizationPath", "/oauth2/authorization/google"
        ));
    }

    @PostMapping("/oauth2/complete-role")
    public ResponseEntity<Map<String, Object>> completeOAuthRole(
            @RequestBody CompleteRoleRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        User authenticated = extractAuthenticatedUser(authentication);
        if (authenticated == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        User updated = googleOAuth2Service.completeRoleSelection(authenticated.getId(), request.role());
        return issueAuthenticatedResponse(updated, "LOW", httpRequest, httpResponse, "Role updated successfully");
    }

    @PostMapping("/oauth2/link-account")
    public ResponseEntity<Map<String, Object>> linkGoogleAccount(
            @RequestBody LinkGoogleRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        try {
            User linked = googleOAuth2Service.linkGoogleAccountWithPassword(request.linkToken(), request.password());
            return issueAuthenticatedResponse(linked, "LOW", httpRequest, httpResponse, "Google account linked successfully");
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/role-check/customer")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'AGENT', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> customerRoleCheck(Authentication authentication) {
        User user = extractAuthenticatedUser(authentication);
        return ResponseEntity.ok(Map.of("access", "GRANTED", "role", user != null ? user.getPrimaryRole() : "CUSTOMER"));
    }

    @GetMapping("/role-check/agent")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> agentRoleCheck(Authentication authentication) {
        User user = extractAuthenticatedUser(authentication);
        return ResponseEntity.ok(Map.of("access", "GRANTED", "role", user != null ? user.getPrimaryRole() : "AGENT"));
    }

    @GetMapping("/role-check/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> adminRoleCheck(Authentication authentication) {
        User user = extractAuthenticatedUser(authentication);
        return ResponseEntity.ok(Map.of("access", "GRANTED", "role", user != null ? user.getPrimaryRole() : "ADMIN"));
    }

    @PostMapping("/webauthn/register/options")
    public ResponseEntity<?> webAuthnRegisterOptions(
            @RequestBody WebAuthnEmailRequest request,
            HttpServletRequest httpRequest
    ) {
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(request.email());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Account not found."));
        }
        User user = userOpt.get();
        return ResponseEntity.ok(webAuthnService.createRegistrationOptions(
                user.getId(), user.getEmail(), user.getUsername(), resolveRpId(httpRequest)
        ));
    }

    @PostMapping("/webauthn/register/verify")
    public ResponseEntity<Map<String, Object>> webAuthnRegisterVerify(
            @RequestBody WebAuthnRegisterVerifyRequest request,
            HttpServletRequest httpRequest
    ) {
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(request.email());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Account not found."));
        }
        User user = userOpt.get();
        try {
            webAuthnService.verifyRegistration(
                    user.getId(),
                    resolveRpId(httpRequest),
                    request.credentialId(),
                    request.clientDataJSON(),
                    request.authenticatorData(),
                    request.publicKeySpki(),
                    request.algorithm()
            );
            user.setBiometricEnrolled(true);
            user.setAccountStatus("ACTIVE");
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Biometric credential enrolled successfully."));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/webauthn/login/options")
    public ResponseEntity<?> webAuthnLoginOptions(
            @RequestBody WebAuthnEmailRequest request,
            HttpServletRequest httpRequest
    ) {
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(request.email());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Account not found."));
        }
        try {
            return ResponseEntity.ok(webAuthnService.createAuthenticationOptions(
                    userOpt.get().getId(),
                    resolveRpId(httpRequest)
            ));
        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/webauthn/login/verify")
    public ResponseEntity<Map<String, Object>> webAuthnLoginVerify(
            @RequestBody WebAuthnLoginVerifyRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        String rateKey = resolveRateLimitKey(request.visitorId(), httpRequest);
        if (deviceSecurityService.isBlocked(rateKey)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many failed attempts from this device. Please try again in a few minutes."));
        }
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(request.email());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication failed."));
        }
        User user = userOpt.get();
        try {
            webAuthnService.verifyAuthentication(
                    user.getId(),
                    resolveRpId(httpRequest),
                    request.credentialId(),
                    request.clientDataJSON(),
                    request.authenticatorData(),
                    request.signature()
            );
            String riskLevel = deviceSecurityService.recordLoginSuccess(
                    user.getId(), user.getEmail(), rateKey, httpRequest.getHeader("User-Agent")
            );
            return issueAuthenticatedResponse(user, riskLevel, httpRequest, httpResponse, "Biometric verification successful.");
        } catch (IllegalArgumentException ex) {
            deviceSecurityService.recordLoginFailure(user.getId(), user.getEmail(), rateKey, ex.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/webauthn/credentials")
    public ResponseEntity<?> listWebAuthnCredentials(Authentication authentication, HttpServletRequest httpRequest) {
        Long userId = resolveAuthenticatedUserId(authentication, httpRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        List<Map<String, Object>> list = credentialRepository.findByUserId(userId).stream()
                .map(c -> Map.<String, Object>of(
                        "id", c.getId(),
                        "deviceName", c.getDeviceName() != null ? c.getDeviceName() : "Passkey Device",
                        "createdAt", c.getCreatedAt().toString(),
                        "lastUsedAt", c.getLastUsedAt() != null ? c.getLastUsedAt().toString() : ""
                ))
                .toList();
        return ResponseEntity.ok(list);
    }

    @PatchMapping("/webauthn/credentials/{id}")
    public ResponseEntity<Map<String, Object>> renameWebAuthnCredential(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication,
            HttpServletRequest httpRequest
    ) {
        Long userId = resolveAuthenticatedUserId(authentication, httpRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        Optional<WebAuthnCredential> credOpt = credentialRepository.findById(id);
        if (credOpt.isEmpty() || !credOpt.get().getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Passkey not found."));
        }
        String newName = body.getOrDefault("deviceName", "").trim();
        if (newName.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Device name is required."));
        }
        WebAuthnCredential cred = credOpt.get();
        cred.setDeviceName(newName.length() > 100 ? newName.substring(0, 100) : newName);
        credentialRepository.save(cred);
        return ResponseEntity.ok(Map.of("message", "Passkey renamed."));
    }

    @DeleteMapping("/webauthn/credentials/{id}")
    public ResponseEntity<Map<String, Object>> deleteWebAuthnCredential(
            @PathVariable Long id,
            Authentication authentication,
            HttpServletRequest httpRequest
    ) {
        Long userId = resolveAuthenticatedUserId(authentication, httpRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        Optional<WebAuthnCredential> credOpt = credentialRepository.findById(id);
        if (credOpt.isEmpty() || !credOpt.get().getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Passkey not found."));
        }
        credentialRepository.delete(credOpt.get());
        userRepository.findById(userId).ifPresent(user -> {
            user.setBiometricEnrolled(webAuthnService.hasCredentials(userId));
            userRepository.save(user);
        });
        return ResponseEntity.ok(Map.of("message", "Passkey removed."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        PasswordResetService.ResetResult result = passwordResetService.sendResetOtp(request.email());
        return result.isSuccess()
                ? ResponseEntity.ok(Map.of(
                        "message", result.message(),
                        "expiresInSeconds", PasswordResetService.OTP_EXPIRY_MINUTES * 60
                ))
                : ResponseEntity.status(result.status()).body(Map.of("message", result.message()));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody VerifyOtpRequest request) {
        return toResponse(passwordResetService.verifyOtp(request.email(), request.otp()));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody ResetPasswordRequest request) {
        if (request.token() != null && !request.token().isBlank()) {
            return toResponse(passwordResetService.resetPasswordByToken(request.token(), request.newPassword()));
        }
        return toResponse(passwordResetService.resetPassword(
                request.email(),
                request.otp(),
                request.newPassword()
        ));
    }

    @GetMapping("/devices")
    public ResponseEntity<?> getUserDevices(Authentication authentication, HttpServletRequest httpRequest) {
        Long userId = resolveAuthenticatedUserId(authentication, httpRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(deviceSecurityService.getUserDevices(userId));
    }

    @GetMapping("/security-events")
    public ResponseEntity<?> getSecurityEvents(Authentication authentication, HttpServletRequest httpRequest) {
        Long userId = resolveAuthenticatedUserId(authentication, httpRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        return ResponseEntity.ok(deviceSecurityService.getRecentEvents(userId));
    }

    @PostMapping("/devices/{deviceId}/revoke")
    public ResponseEntity<Map<String, Object>> revokeDevice(
            @PathVariable Long deviceId,
            Authentication authentication,
            HttpServletRequest httpRequest
    ) {
        Long userId = resolveAuthenticatedUserId(authentication, httpRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }
        boolean revoked = deviceSecurityService.revokeDevice(userId, deviceId);
        if (!revoked) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Device not found."));
        }
        return ResponseEntity.ok(Map.of("message", "Device revoked successfully."));
    }

    private ResponseEntity<Map<String, Object>> issueAuthenticatedResponse(
            User user,
            String riskLevel,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse,
            String message
    ) {
        HttpSession session = httpRequest.getSession(true);
        session.setAttribute(SESSION_USER_ID, user.getId());
        session.setAttribute(SESSION_USER_EMAIL, user.getEmail());

        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = refreshTokenService.issueRefreshToken(user.getId());
        setAuthCookies(httpResponse, accessToken, refreshToken);

        boolean biometricEnrolled = user.isBiometricEnrolled() && webAuthnService.hasCredentials(user.getId());
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", message);
        body.put("username", user.getUsername());
        body.put("email", user.getEmail());
        body.put("role", user.getPrimaryRole());
        body.put("emailVerified", user.isEmailVerified());
        body.put("riskLevel", riskLevel);
        body.put("biometricEnrolled", biometricEnrolled);
        body.put("accessToken", accessToken);
        body.put("tokenType", "Bearer");
        body.put("expiresInSeconds", jwtService.getAccessExpirationSeconds());
        body.put("loginAt", Instant.now().toEpochMilli());
        body.put("sessionMaxAgeSeconds", refreshTokenService.getRefreshExpirationSeconds());
        body.put("user", UserProfileDto.from(user));
        return ResponseEntity.ok(body);
    }

    private void setAuthCookies(HttpServletResponse response, String accessToken, String refreshToken) {
        ResponseCookie accessCookie = ResponseCookie.from(JwtAuthenticationFilter.ACCESS_COOKIE_NAME, accessToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(jwtService.getAccessExpirationSeconds())
                .build();
        ResponseCookie refreshCookie = ResponseCookie.from(REFRESH_COOKIE_NAME, refreshToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(refreshTokenService.getRefreshExpirationSeconds())
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, accessCookie.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());
    }

    private void clearAuthCookies(HttpServletResponse response) {
        ResponseCookie clearAccess = ResponseCookie.from(JwtAuthenticationFilter.ACCESS_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();
        ResponseCookie clearRefresh = ResponseCookie.from(REFRESH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, clearAccess.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, clearRefresh.toString());
    }

    private String resolveRefreshToken(RefreshRequest body, HttpServletRequest request) {
        if (body != null && body.refreshToken() != null && !body.refreshToken().isBlank()) {
            return body.refreshToken().trim();
        }
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (REFRESH_COOKIE_NAME.equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    private User extractAuthenticatedUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof User user) {
            return user;
        }
        return null;
    }

    private Long resolveAuthenticatedUserId(Authentication authentication, HttpServletRequest httpRequest) {
        User user = extractAuthenticatedUser(authentication);
        if (user != null) {
            return user.getId();
        }
        HttpSession session = httpRequest.getSession(false);
        if (session != null && session.getAttribute(SESSION_USER_ID) instanceof Long id) {
            return id;
        }
        return null;
    }

    private String resolveRateLimitKey(String visitorId, HttpServletRequest request) {
        if (visitorId != null && !visitorId.isBlank()) {
            return visitorId.trim();
        }
        String remoteAddr = request.getRemoteAddr();
        return "ip:" + (remoteAddr != null ? remoteAddr : "unknown");
    }

    private String resolveRpId(HttpServletRequest request) {
        String serverName = request.getServerName();
        return (serverName == null || serverName.isBlank()) ? "localhost" : serverName;
    }

    private ResponseEntity<Map<String, Object>> toResponse(PasswordResetService.ResetResult result) {
        return ResponseEntity.status(result.status()).body(Map.of("message", result.message()));
    }

    public record RegisterRequest(
            String username,
            String email,
            String phone,
            String role,
            String password,
            String confirmPassword,
            String visitorId
    ) {
    }

    public record LoginRequest(String email, String password, String visitorId) {
    }

    public record RefreshRequest(String refreshToken) {
    }

    public record VerifyEmailRequest(String token) {
    }

    public record CompleteRoleRequest(String role) {
    }

    public record LinkGoogleRequest(String linkToken, String password) {
    }

    public record ForgotPasswordRequest(String email, String visitorId) {
    }

    public record VerifyOtpRequest(String email, String otp, String visitorId) {
    }

    public record ResetPasswordRequest(String email, String otp, String token, String newPassword, String visitorId) {
    }

    public record WebAuthnEmailRequest(String email) {
    }

    public record WebAuthnRegisterVerifyRequest(
            String email,
            String credentialId,
            String clientDataJSON,
            String authenticatorData,
            String publicKeySpki,
            int algorithm
    ) {
    }

    public record WebAuthnLoginVerifyRequest(
            String email,
            String visitorId,
            String credentialId,
            String clientDataJSON,
            String authenticatorData,
            String signature
    ) {
    }
}
