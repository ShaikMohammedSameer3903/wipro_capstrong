package com.wipro.auth.security;

import com.wipro.auth.model.User;
import com.wipro.auth.service.RefreshTokenService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

/**
 * Completes Google OAuth 2.0 login, issues HttpOnly JWT/refresh cookies, and redirects to the frontend callback.
 */
@Component
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final GoogleOAuth2Service googleOAuth2Service;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final String frontendBaseUrl;
    private final boolean cookieSecure;

    public GoogleOAuth2SuccessHandler(
            GoogleOAuth2Service googleOAuth2Service,
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            @Value("${estatehub.frontend.base-url:http://localhost:5174}") String frontendBaseUrl,
            @Value("${estatehub.security.cookie-secure:false}") boolean cookieSecure
    ) {
        this.googleOAuth2Service = googleOAuth2Service;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.frontendBaseUrl = frontendBaseUrl;
        this.cookieSecure = cookieSecure;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException {
        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
        String subject = oauthUser.getAttribute("sub");
        String email = oauthUser.getAttribute("email");
        Boolean emailVerified = oauthUser.getAttribute("email_verified");
        String fullName = oauthUser.getAttribute("name");

        try {
            GoogleOAuth2Service.OAuthOutcome outcome = googleOAuth2Service.processGoogleLogin(
                    subject,
                    email,
                    Boolean.TRUE.equals(emailVerified),
                    fullName
            );

            if (outcome instanceof GoogleOAuth2Service.OAuthOutcome.LinkRequired linkRequired) {
                String redirectUrl = UriComponentsBuilder.fromUriString(frontendBaseUrl + "/oauth/callback")
                        .queryParam("status", "link_required")
                        .queryParam("email", linkRequired.email())
                        .queryParam("linkToken", linkRequired.linkToken())
                        .build()
                        .toUriString();
                response.sendRedirect(redirectUrl);
                return;
            }

            GoogleOAuth2Service.OAuthOutcome.Authenticated authOutcome =
                    (GoogleOAuth2Service.OAuthOutcome.Authenticated) outcome;
            User user = authOutcome.user();

            String accessToken = jwtService.generateAccessToken(user);
            String refreshToken = refreshTokenService.issueRefreshToken(user.getId());

            ResponseCookie accessCookie = ResponseCookie.from(JwtAuthenticationFilter.ACCESS_COOKIE_NAME, accessToken)
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .sameSite("Lax")
                    .path("/")
                    .maxAge(jwtService.getAccessExpirationSeconds())
                    .build();
            ResponseCookie refreshCookie = ResponseCookie.from("eh_refresh_token", refreshToken)
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .sameSite("Lax")
                    .path("/api/auth")
                    .maxAge(refreshTokenService.getRefreshExpirationSeconds())
                    .build();

            response.addHeader(HttpHeaders.SET_COOKIE, accessCookie.toString());
            response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());

            String redirectUrl = UriComponentsBuilder.fromUriString(frontendBaseUrl + "/oauth/callback")
                    .queryParam("status", authOutcome.needsRoleSelection() ? "role_required" : "success")
                    .build()
                    .toUriString();
            response.sendRedirect(redirectUrl);
        } catch (RuntimeException ex) {
            String redirectUrl = UriComponentsBuilder.fromUriString(frontendBaseUrl + "/oauth/callback")
                    .queryParam("status", "error")
                    .queryParam("message", ex.getMessage())
                    .build()
                    .toUriString();
            response.sendRedirect(redirectUrl);
        }
    }
}
