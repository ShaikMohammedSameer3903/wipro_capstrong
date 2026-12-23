package com.estatehub.notification.controller;

import com.estatehub.notification.dto.NotificationDtos.CreateNotificationRequest;
import com.estatehub.notification.dto.NotificationDtos.NotificationResponse;
import com.estatehub.notification.dto.NotificationDtos.UnreadCountResponse;
import com.estatehub.notification.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.estatehub.notification.service.NotificationDomainService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

@RestController
@Tag(name = "Notifications", description = "In-app notifications, real-time alerts, and internal dispatch endpoints")
public class NotificationController {

    private final NotificationDomainService notificationService;
    private final String internalSecret;

    public NotificationController(
            NotificationDomainService notificationService,
            @Value("${estatehub.internal.secret:estatehub-internal-service-dev-key}") String internalSecret
    ) {
        this.notificationService = notificationService;
        this.internalSecret = internalSecret;
    }

    @PostMapping("/api/notifications/internal")
    @Operation(summary = "Internal endpoint for microservices (or Admin) to dispatch a notification")
    public ResponseEntity<NotificationResponse> createInternal(
            @RequestHeader(value = "X-Internal-Secret", required = false) String headerSecret,
            Authentication authentication,
            @Valid @RequestBody CreateNotificationRequest request
    ) {
        boolean isInternalCaller = headerSecret != null && MessageDigest.isEqual(
                internalSecret.getBytes(StandardCharsets.UTF_8),
                headerSecret.getBytes(StandardCharsets.UTF_8)
        );
        boolean isAdmin = authentication != null
                && authentication.getPrincipal() instanceof AuthenticatedPrincipal p
                && p.hasRole("ADMIN");

        if (!isInternalCaller && !isAdmin) {
            throw new AccessDeniedException("Unauthorized internal notification dispatch.");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(notificationService.createNotification(request));
    }

    @GetMapping("/api/notifications/my")
    @Operation(summary = "Get notifications for the signed-in user")
    public ResponseEntity<List<NotificationResponse>> getMyNotifications(
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            Authentication authentication
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(notificationService.listMyNotifications(principal, unreadOnly));
    }

    @GetMapping("/api/notifications/my/unread-count")
    @Operation(summary = "Get unread notification count for the signed-in user")
    public ResponseEntity<UnreadCountResponse> getUnreadCount(Authentication authentication) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(notificationService.getUnreadCount(principal));
    }

    @PutMapping("/api/notifications/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long id,
            Authentication authentication
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(notificationService.markAsRead(id, principal));
    }

    @PutMapping("/api/notifications/read-all")
    @Operation(summary = "Mark all unread notifications as read")
    public ResponseEntity<Void> markAllAsRead(Authentication authentication) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        notificationService.markAllAsRead(principal);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/notifications")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin view of recent platform notifications")
    public ResponseEntity<List<NotificationResponse>> listForAdmin() {
        return ResponseEntity.ok(notificationService.listRecentForAdmin());
    }
}
