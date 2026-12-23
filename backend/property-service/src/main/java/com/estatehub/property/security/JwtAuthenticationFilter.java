package com.estatehub.property.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.List;

/**
 * Validates JWT access tokens issued by auth-service (via Authorization Bearer header
 * or eh_access_token HttpOnly cookie) and sets the authenticated user principal.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String ACCESS_COOKIE_NAME = "eh_access_token";
    private final SecretKey signingKey;

    public JwtAuthenticationFilter(
            @Value("${estatehub.jwt.secret:estatehub-dev-only-change-this-256-bit-secret-key-before-production}") String secret
    ) {
        this.signingKey = Keys.hmacShaKeyFor(derive256BitKey(secret));
    }

    public record AuthenticatedPrincipal(
            Long userId,
            String email,
            String username,
            List<String> roles
    ) {
        public boolean hasRole(String role) {
            return roles != null && roles.stream().anyMatch(r -> r.equalsIgnoreCase(role));
        }

        public String primaryRole() {
            return (roles != null && !roles.isEmpty()) ? roles.get(0) : "CUSTOMER";
        }
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String token = resolveToken(request);
        if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                Claims claims = Jwts.parser()
                        .verifyWith(signingKey)
                        .build()
                        .parseSignedClaims(token)
                        .getPayload();

                Long userId = Long.valueOf(claims.getSubject());
                String email = claims.get("email", String.class);
                String username = claims.get("username", String.class);
                List<?> rawRoles = claims.get("roles", List.class);
                List<String> roles = rawRoles == null
                        ? List.of("CUSTOMER")
                        : rawRoles.stream().map(Object::toString).toList();

                List<SimpleGrantedAuthority> authorities = roles.stream()
                        .map(r -> new SimpleGrantedAuthority("ROLE_" + r))
                        .toList();

                AuthenticatedPrincipal principal = new AuthenticatedPrincipal(userId, email, username, roles);
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(principal, null, authorities);
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (JwtException | IllegalArgumentException ignored) {
                // Invalid/expired token leaves request unauthenticated
            }
        }
        filterChain.doFilter(request, response);
    }

    private String resolveToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return header.substring(7).trim();
        }
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (ACCESS_COOKIE_NAME.equals(cookie.getName()) && cookie.getValue() != null && !cookie.getValue().isBlank()) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    private byte[] derive256BitKey(String secret) {
        try {
            return MessageDigest.getInstance("SHA-256")
                    .digest(secret.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
