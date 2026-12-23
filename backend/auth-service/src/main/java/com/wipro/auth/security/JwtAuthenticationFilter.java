package com.wipro.auth.security;

import com.wipro.auth.model.User;
import com.wipro.auth.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * Populates Spring SecurityContext from a valid Bearer JWT, HttpOnly access cookie,
 * or existing authenticated HttpSession (for legacy WebAuthn endpoints).
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String ACCESS_COOKIE_NAME = "eh_access_token";
    private static final String SESSION_USER_ID = "AUTH_USER_ID";

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            authenticateFromJwtOrSession(request);
        }
        filterChain.doFilter(request, response);
    }

    private void authenticateFromJwtOrSession(HttpServletRequest request) {
        String token = resolveToken(request);
        if (token != null) {
            try {
                Claims claims = jwtService.parseAndValidate(token);
                Long userId = Long.valueOf(claims.getSubject());
                Optional<User> userOpt = userRepository.findById(userId);
                if (userOpt.isPresent() && "ACTIVE".equalsIgnoreCase(userOpt.get().getAccountStatus())) {
                    setAuthentication(userOpt.get(), request);
                    return;
                }
            } catch (JwtException | IllegalArgumentException ignored) {
                // Invalid or expired JWT leaves SecurityContext unauthenticated
            }
        }

        HttpSession session = request.getSession(false);
        if (session != null && session.getAttribute(SESSION_USER_ID) instanceof Long sessionUserId) {
            userRepository.findById(sessionUserId)
                    .filter(u -> "ACTIVE".equalsIgnoreCase(u.getAccountStatus()))
                    .ifPresent(user -> setAuthentication(user, request));
        }
    }

    private void setAuthentication(User user, HttpServletRequest request) {
        List<SimpleGrantedAuthority> authorities = user.getRoles().isEmpty()
                ? List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER"))
                : user.getRoles().stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role.getName()))
                .toList();

        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(user, null, authorities);
        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authToken);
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
}
