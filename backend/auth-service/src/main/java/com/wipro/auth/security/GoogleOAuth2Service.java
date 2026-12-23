package com.wipro.auth.security;

import com.wipro.auth.model.Role;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.RoleRepository;
import com.wipro.auth.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Date;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Handles Google OAuth 2.0 user resolution, safe account linking, and role selection.
 */
@Service
public class GoogleOAuth2Service {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final SecretKey linkSigningKey;

    public GoogleOAuth2Service(
            UserRepository userRepository,
            RoleRepository roleRepository,
            BCryptPasswordEncoder passwordEncoder,
            @Value("${estatehub.jwt.secret:estatehub-dev-only-change-this-256-bit-secret-key-before-production}") String secret
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.linkSigningKey = Keys.hmacShaKeyFor(deriveKey(secret));
    }

    public sealed interface OAuthOutcome permits OAuthOutcome.Authenticated, OAuthOutcome.LinkRequired {
        record Authenticated(User user, boolean needsRoleSelection) implements OAuthOutcome {
        }

        record LinkRequired(String email, String linkToken) implements OAuthOutcome {
        }
    }

    @Transactional
    public OAuthOutcome processGoogleLogin(String subject, String email, boolean emailVerified, String fullName) {
        if (subject == null || subject.isBlank() || email == null || email.isBlank()) {
            throw new IllegalArgumentException("Google account did not provide a valid subject or email.");
        }
        if (!emailVerified) {
            throw new IllegalArgumentException("Google email address is not verified.");
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        Optional<User> linkedGoogleUser = userRepository.findByOauthProviderAndOauthSubject("GOOGLE", subject);
        if (linkedGoogleUser.isPresent()) {
            User user = linkedGoogleUser.get();
            if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
                throw new IllegalStateException("Account is suspended or inactive.");
            }
            return new OAuthOutcome.Authenticated(user, user.isNeedsRoleSelection());
        }

        Optional<User> existingEmailUser = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (existingEmailUser.isPresent()) {
            User existing = existingEmailUser.get();
            if ("GOOGLE".equalsIgnoreCase(existing.getOauthProvider()) && subject.equals(existing.getOauthSubject())) {
                return new OAuthOutcome.Authenticated(existing, existing.isNeedsRoleSelection());
            }
            // Do not silently merge an existing password account; require password verification to link
            String linkToken = createLinkToken(existing.getId(), normalizedEmail, subject);
            return new OAuthOutcome.LinkRequired(normalizedEmail, linkToken);
        }

        // Create a brand-new Google-backed user and prompt for Customer/Agent role selection
        User newUser = new User();
        newUser.setUsername(generateUniqueUsername(fullName, normalizedEmail));
        newUser.setEmail(normalizedEmail);
        // Store an unusable random hash since Google users authenticate via OAuth2
        newUser.setPassword(passwordEncoder.encode(UUID.randomUUID() + "-" + UUID.randomUUID()));
        newUser.setOauthProvider("GOOGLE");
        newUser.setOauthSubject(subject);
        newUser.setEmailVerified(true);
        newUser.setAccountStatus("ACTIVE");
        newUser.setNeedsRoleSelection(true);

        Role defaultRole = roleRepository.findByName("CUSTOMER")
                .orElseGet(() -> roleRepository.save(new Role("CUSTOMER")));
        newUser.setRoles(new java.util.HashSet<>(Set.of(defaultRole)));

        User saved = userRepository.save(newUser);
        return new OAuthOutcome.Authenticated(saved, true);
    }

    @Transactional
    public User completeRoleSelection(Long userId, String requestedRole) {
        String normalizedRole = "AGENT".equalsIgnoreCase(requestedRole) ? "AGENT" : "CUSTOMER";
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));
        Role role = roleRepository.findByName(normalizedRole)
                .orElseGet(() -> roleRepository.save(new Role(normalizedRole)));
        user.getRoles().clear();
        user.getRoles().add(role);
        user.setNeedsRoleSelection(false);
        return userRepository.save(user);
    }

    @Transactional
    public User linkGoogleAccountWithPassword(String linkToken, String rawPassword) {
        Claims claims = Jwts.parser()
                .verifyWith(linkSigningKey)
                .build()
                .parseSignedClaims(linkToken)
                .getPayload();

        Long userId = Long.valueOf(claims.getSubject());
        String googleSub = claims.get("sub_google", String.class);
        if (googleSub == null || googleSub.isBlank()) {
            throw new IllegalArgumentException("Invalid account-linking token.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User account not found."));

        if (rawPassword == null || !passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new IllegalArgumentException("Incorrect password. Account linking cancelled.");
        }

        user.setOauthProvider("GOOGLE");
        user.setOauthSubject(googleSub);
        user.setEmailVerified(true);
        return userRepository.save(user);
    }

    private String createLinkToken(Long userId, String email, String googleSubject) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("email", email)
                .claim("sub_google", googleSubject)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(600)))
                .signWith(linkSigningKey)
                .compact();
    }

    private String generateUniqueUsername(String fullName, String email) {
        String base = (fullName != null && !fullName.isBlank())
                ? fullName.trim()
                : email.substring(0, email.indexOf('@'));
        if (!userRepository.existsByUsername(base)) {
            return base;
        }
        String candidate = base + " #" + UUID.randomUUID().toString().substring(0, 6);
        while (userRepository.existsByUsername(candidate)) {
            candidate = base + " #" + UUID.randomUUID().toString().substring(0, 6);
        }
        return candidate;
    }

    private byte[] deriveKey(String secret) {
        try {
            return MessageDigest.getInstance("SHA-256")
                    .digest(("link:" + secret).getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
