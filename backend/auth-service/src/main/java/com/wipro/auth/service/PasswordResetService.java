package com.wipro.auth.service;

import com.wipro.auth.model.PasswordResetOtp;
import com.wipro.auth.model.PasswordResetToken;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.PasswordResetOtpRepository;
import com.wipro.auth.repository.PasswordResetTokenRepository;
import com.wipro.auth.repository.UserRepository;
import com.wipro.auth.security.PasswordValidator;
import com.wipro.auth.security.TokenHashUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;

/**
 * Manages password reset flows (6-digit OTP and time-limited reset link tokens)
 * with anti-enumeration responses and single-use invalidation.
 */
@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    public static final long OTP_EXPIRY_MINUTES = 5;
    public static final long TOKEN_EXPIRY_MINUTES = 15;
    private static final int MAX_ATTEMPTS = 5;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final String GENERIC_RESET_MESSAGE =
            "If an account exists for that email address, password reset instructions have been sent.";

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final String frontendBaseUrl;

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetOtpRepository otpRepository,
            PasswordResetTokenRepository resetTokenRepository,
            BCryptPasswordEncoder passwordEncoder,
            EmailService emailService,
            @Value("${estatehub.frontend.base-url:http://localhost:5174}") String frontendBaseUrl
    ) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.frontendBaseUrl = frontendBaseUrl;
    }

    public record ResetResult(HttpStatus status, String message) {
        public boolean isSuccess() {
            return status.is2xxSuccessful();
        }
    }

    @Transactional
    public ResetResult sendResetOtp(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, "Email address is required.");
        }

        String normalizedEmail = rawEmail.trim().toLowerCase(Locale.ROOT);
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (userOpt.isEmpty()) {
            // Generic response avoids account enumeration
            return new ResetResult(HttpStatus.OK, GENERIC_RESET_MESSAGE);
        }

        String otp = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        String otpHash = passwordEncoder.encode(otp);
        Instant expiresAt = Instant.now().plus(Duration.ofMinutes(OTP_EXPIRY_MINUTES));

        PasswordResetOtp record = otpRepository.findByEmail(normalizedEmail)
                .orElseGet(() -> new PasswordResetOtp(normalizedEmail, otpHash, expiresAt));
        record.setOtpHash(otpHash);
        record.setExpiresAt(expiresAt);
        record.setVerified(false);
        record.setAttempts(0);
        otpRepository.save(record);

        String rawResetToken = TokenHashUtil.generateOpaqueToken();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUserId(userOpt.get().getId());
        resetToken.setTokenHash(TokenHashUtil.sha256Hex(rawResetToken));
        resetToken.setExpiresAt(Instant.now().plus(Duration.ofMinutes(TOKEN_EXPIRY_MINUTES)));
        resetToken.setUsed(false);
        resetTokenRepository.save(resetToken);

        if (emailService.isConfigured()) {
            try {
                emailService.sendPasswordResetOtp(userOpt.get().getEmail(), otp, OTP_EXPIRY_MINUTES);
                emailService.sendPasswordResetLink(
                        userOpt.get().getEmail(),
                        frontendBaseUrl + "/reset-password?token=" + rawResetToken,
                        TOKEN_EXPIRY_MINUTES
                );
            } catch (MailException ex) {
                log.warn("Failed to send password reset email for userId={}: {}", userOpt.get().getId(), ex.getMessage());
            }
        } else {
            log.info("SMTP not configured; reset token/OTP generated for userId={}", userOpt.get().getId());
        }

        return new ResetResult(HttpStatus.OK, GENERIC_RESET_MESSAGE);
    }

    @Transactional
    public ResetResult verifyOtp(String rawEmail, String rawOtp) {
        ResetValidationResult validation = validateOtpRecord(rawEmail, rawOtp, false);
        if (!validation.valid()) {
            return validation.error();
        }

        PasswordResetOtp record = validation.record();
        record.setVerified(true);
        otpRepository.save(record);

        return new ResetResult(HttpStatus.OK, "OTP verified. You can now create a new password.");
    }

    @Transactional
    public ResetResult resetPassword(String rawEmail, String rawOtp, String newPassword) {
        var passwordErrors = PasswordValidator.validate(newPassword);
        if (!passwordErrors.isEmpty()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, passwordErrors.get(0));
        }

        ResetValidationResult validation = validateOtpRecord(rawEmail, rawOtp, true);
        if (!validation.valid()) {
            return validation.error();
        }

        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(rawEmail.trim());
        if (userOpt.isEmpty()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, "Unable to reset password.");
        }

        User user = userOpt.get();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        otpRepository.delete(validation.record());

        return new ResetResult(
                HttpStatus.OK,
                "Password reset successful. Please sign in with your new password."
        );
    }

    @Transactional
    public ResetResult resetPasswordByToken(String rawToken, String newPassword) {
        if (rawToken == null || rawToken.isBlank()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, "Reset token is required.");
        }
        var passwordErrors = PasswordValidator.validate(newPassword);
        if (!passwordErrors.isEmpty()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, passwordErrors.get(0));
        }

        String hash = TokenHashUtil.sha256Hex(rawToken.trim());
        Optional<PasswordResetToken> tokenOpt = resetTokenRepository.findByTokenHash(hash);
        if (tokenOpt.isEmpty()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, "Invalid or expired password reset token.");
        }

        PasswordResetToken resetToken = tokenOpt.get();
        if (resetToken.isUsed() || Instant.now().isAfter(resetToken.getExpiresAt())) {
            return new ResetResult(HttpStatus.BAD_REQUEST, "Password reset token has expired or already been used.");
        }

        Optional<User> userOpt = userRepository.findById(resetToken.getUserId());
        if (userOpt.isEmpty()) {
            return new ResetResult(HttpStatus.BAD_REQUEST, "Invalid password reset token.");
        }

        User user = userOpt.get();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);

        return new ResetResult(
                HttpStatus.OK,
                "Password reset successful. Please sign in with your new password."
        );
    }

    private ResetValidationResult validateOtpRecord(String rawEmail, String rawOtp, boolean requireVerified) {
        if (rawEmail == null || rawEmail.isBlank() || rawOtp == null || rawOtp.isBlank()) {
            return ResetValidationResult.fail(HttpStatus.BAD_REQUEST, "Email and 6-digit OTP are required.");
        }

        String trimmedOtp = rawOtp.trim();
        if (!trimmedOtp.matches("\\d{6}")) {
            return ResetValidationResult.fail(HttpStatus.BAD_REQUEST, "Please enter a valid 6-digit numeric OTP.");
        }

        String normalizedEmail = rawEmail.trim().toLowerCase(Locale.ROOT);
        Optional<PasswordResetOtp> recordOpt = otpRepository.findByEmail(normalizedEmail);
        if (recordOpt.isEmpty()) {
            return ResetValidationResult.fail(HttpStatus.BAD_REQUEST, "Invalid or expired OTP.");
        }

        PasswordResetOtp record = recordOpt.get();
        if (Instant.now().isAfter(record.getExpiresAt())) {
            otpRepository.delete(record);
            return ResetValidationResult.fail(HttpStatus.BAD_REQUEST, "OTP has expired (5-minute limit). Please request a new OTP.");
        }

        if (record.getAttempts() >= MAX_ATTEMPTS) {
            otpRepository.delete(record);
            return ResetValidationResult.fail(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Too many invalid attempts. Please request a new OTP."
            );
        }

        if (!passwordEncoder.matches(trimmedOtp, record.getOtpHash())) {
            record.setAttempts(record.getAttempts() + 1);
            otpRepository.save(record);
            return ResetValidationResult.fail(HttpStatus.BAD_REQUEST, "Invalid OTP. Please try again.");
        }

        if (requireVerified && !record.isVerified()) {
            return ResetValidationResult.fail(HttpStatus.BAD_REQUEST, "Please verify your OTP before resetting your password.");
        }

        return ResetValidationResult.ok(record);
    }

    private record ResetValidationResult(boolean valid, PasswordResetOtp record, ResetResult error) {
        static ResetValidationResult ok(PasswordResetOtp record) {
            return new ResetValidationResult(true, record, null);
        }

        static ResetValidationResult fail(HttpStatus status, String message) {
            return new ResetValidationResult(false, null, new ResetResult(status, message));
        }
    }
}
