package com.wipro.auth.service;

import com.wipro.auth.model.RefreshToken;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.RefreshTokenRepository;
import com.wipro.auth.repository.UserRepository;
import com.wipro.auth.security.TokenHashUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

/**
 * Issues and rotates opaque refresh tokens stored as SHA-256 hashes.
 * Detects token reuse and revokes active tokens for the affected user.
 */
@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;
    private final long refreshExpirationMs;

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository,
            UserRepository userRepository,
            @Value("${estatehub.jwt.refresh-expiration-ms:10800000}") long refreshExpirationMs
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.userRepository = userRepository;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public record RotationResult(User user, String newRefreshToken) {
    }

    @Transactional
    public String issueRefreshToken(Long userId) {
        String rawToken = TokenHashUtil.generateOpaqueToken();
        RefreshToken token = new RefreshToken();
        token.setUserId(userId);
        token.setTokenHash(TokenHashUtil.sha256Hex(rawToken));
        token.setExpiresAt(Instant.now().plusMillis(refreshExpirationMs));
        token.setRevoked(false);
        refreshTokenRepository.save(token);
        return rawToken;
    }

    @Transactional
    public Optional<RotationResult> rotateRefreshToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return Optional.empty();
        }
        String hash = TokenHashUtil.sha256Hex(rawToken.trim());
        Optional<RefreshToken> existingOpt = refreshTokenRepository.findByTokenHash(hash);
        if (existingOpt.isEmpty()) {
            return Optional.empty();
        }

        RefreshToken existing = existingOpt.get();
        if (existing.isRevoked()) {
            // Token reuse detected: revoke all active tokens for this user
            refreshTokenRepository.revokeAllActiveByUserId(existing.getUserId());
            return Optional.empty();
        }

        if (Instant.now().isAfter(existing.getExpiresAt())) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            return Optional.empty();
        }

        Optional<User> userOpt = userRepository.findById(existing.getUserId());
        if (userOpt.isEmpty() || !"ACTIVE".equalsIgnoreCase(userOpt.get().getAccountStatus())) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            return Optional.empty();
        }

        String nextRawToken = TokenHashUtil.generateOpaqueToken();
        String nextHash = TokenHashUtil.sha256Hex(nextRawToken);
        existing.setRevoked(true);
        existing.setReplacedByHash(nextHash);
        refreshTokenRepository.save(existing);

        RefreshToken nextEntity = new RefreshToken();
        nextEntity.setUserId(existing.getUserId());
        nextEntity.setTokenHash(nextHash);
        // Preserve the original 3-hour deadline from initial login time instead of sliding it
        nextEntity.setExpiresAt(existing.getExpiresAt());
        nextEntity.setRevoked(false);
        refreshTokenRepository.save(nextEntity);

        return Optional.of(new RotationResult(userOpt.get(), nextRawToken));
    }

    @Transactional
    public void revokeToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        String hash = TokenHashUtil.sha256Hex(rawToken.trim());
        refreshTokenRepository.findByTokenHash(hash).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    public long getRefreshExpirationSeconds() {
        return Math.max(1, refreshExpirationMs / 1000);
    }
}
