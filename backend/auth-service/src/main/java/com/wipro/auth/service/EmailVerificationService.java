package com.wipro.auth.service;

import com.wipro.auth.model.EmailVerificationToken;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.EmailVerificationTokenRepository;
import com.wipro.auth.repository.UserRepository;
import com.wipro.auth.security.TokenHashUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Service
public class EmailVerificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailVerificationService.class);
    private static final Duration TOKEN_TTL = Duration.ofHours(24);

    private final EmailVerificationTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final String frontendBaseUrl;

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            UserRepository userRepository,
            EmailService emailService,
            @Value("${estatehub.frontend.base-url:http://localhost:5174}") String frontendBaseUrl
    ) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.frontendBaseUrl = frontendBaseUrl;
    }

    public record VerificationSendResult(boolean emailSent, String verificationUrl) {
    }

    @Transactional
    public VerificationSendResult sendVerificationEmail(User user) {
        String rawToken = TokenHashUtil.generateOpaqueToken();
        EmailVerificationToken token = new EmailVerificationToken();
        token.setUserId(user.getId());
        token.setTokenHash(TokenHashUtil.sha256Hex(rawToken));
        token.setExpiresAt(Instant.now().plus(TOKEN_TTL));
        token.setUsed(false);
        tokenRepository.save(token);

        String link = frontendBaseUrl + "/verify-email?token=" + rawToken;
        if (emailService.isConfigured()) {
            try {
                emailService.sendEmailVerificationLink(user.getEmail(), user.getUsername(), link);
                return new VerificationSendResult(true, link);
            } catch (MailException ex) {
                log.warn("Failed to send verification email to {}: {}", user.getEmail(), ex.getMessage());
                return new VerificationSendResult(false, link);
            }
        }
        log.info("SMTP not configured; email verification link generated for userId={}: {}", user.getId(), link);
        return new VerificationSendResult(false, link);
    }

    @Transactional
    public boolean verifyToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return false;
        }
        String hash = TokenHashUtil.sha256Hex(rawToken.trim());
        Optional<EmailVerificationToken> tokenOpt = tokenRepository.findByTokenHash(hash);
        if (tokenOpt.isEmpty()) {
            return false;
        }
        EmailVerificationToken token = tokenOpt.get();
        if (token.isUsed() || Instant.now().isAfter(token.getExpiresAt())) {
            return false;
        }
        Optional<User> userOpt = userRepository.findById(token.getUserId());
        if (userOpt.isEmpty()) {
            return false;
        }
        User user = userOpt.get();
        user.setEmailVerified(true);
        userRepository.save(user);

        token.setUsed(true);
        tokenRepository.save(token);
        return true;
    }
}
