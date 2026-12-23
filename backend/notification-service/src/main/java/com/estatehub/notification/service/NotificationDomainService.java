package com.estatehub.notification.service;

import com.estatehub.notification.dto.NotificationDtos.CreateNotificationRequest;
import com.estatehub.notification.dto.NotificationDtos.NotificationResponse;
import com.estatehub.notification.dto.NotificationDtos.UnreadCountResponse;
import com.estatehub.notification.model.Notification;
import com.estatehub.notification.repository.NotificationRepository;
import com.estatehub.notification.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class NotificationDomainService {

    private final NotificationRepository notificationRepository;
    private final EmailNotificationService emailService;
    private final NotificationWebSocketHandler webSocketHandler;

    public NotificationDomainService(
            NotificationRepository notificationRepository,
            EmailNotificationService emailService,
            NotificationWebSocketHandler webSocketHandler
    ) {
        this.notificationRepository = notificationRepository;
        this.emailService = emailService;
        this.webSocketHandler = webSocketHandler;
    }

    @Transactional
    public NotificationResponse createNotification(CreateNotificationRequest request) {
        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existing = notificationRepository.findByIdempotencyKey(request.idempotencyKey().trim());
            if (existing.isPresent()) {
                return toResponse(existing.get());
            }
        }

        Notification notification = new Notification();
        notification.setRecipientUserId(request.recipientUserId());
        notification.setRecipientEmail(blankToNull(request.recipientEmail()));
        notification.setRecipientRole(blankToNull(request.recipientRole()));
        notification.setCategory(request.category().trim().toUpperCase());
        notification.setTitle(request.title().trim());
        notification.setMessage(request.message().trim());
        notification.setReferenceType(blankToNull(request.referenceType()));
        notification.setReferenceId(request.referenceId());
        notification.setActionUrl(blankToNull(request.actionUrl()));
        notification.setIdempotencyKey(blankToNull(request.idempotencyKey()));

        if (request.sendEmail()) {
            boolean sent = emailService.trySendEmail(
                    notification.getRecipientEmail(),
                    notification.getTitle(),
                    notification.getMessage()
            );
            notification.setEmailSent(sent);
        }

        Notification saved = notificationRepository.save(notification);
        NotificationResponse response = toResponse(saved);
        webSocketHandler.pushToUser(saved.getRecipientUserId(), response);
        return response;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listMyNotifications(AuthenticatedPrincipal principal, boolean unreadOnly) {
        List<Notification> rows = unreadOnly
                ? notificationRepository.findUnreadForRecipient(principal.userId(), principal.email())
                : notificationRepository.findForRecipient(principal.userId(), principal.email());
        return rows.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UnreadCountResponse getUnreadCount(AuthenticatedPrincipal principal) {
        return new UnreadCountResponse(
                notificationRepository.countUnreadForRecipient(principal.userId(), principal.email())
        );
    }

    @Transactional
    public NotificationResponse markAsRead(Long id, AuthenticatedPrincipal principal) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Notification not found."));

        boolean matchesUser = notification.getRecipientUserId().equals(principal.userId())
                || (notification.getRecipientEmail() != null
                        && principal.email() != null
                        && notification.getRecipientEmail().equalsIgnoreCase(principal.email()));

        if (!matchesUser && !principal.hasRole("ADMIN")) {
            throw new AccessDeniedException("You cannot modify another user's notification.");
        }

        if (!notification.isRead()) {
            notification.setRead(true);
            notification.setReadAt(Instant.now());
            notification = notificationRepository.save(notification);
        }
        return toResponse(notification);
    }

    @Transactional
    public void markAllAsRead(AuthenticatedPrincipal principal) {
        List<Notification> unread = notificationRepository.findUnreadForRecipient(
                principal.userId(), principal.email()
        );
        if (unread.isEmpty()) {
            return;
        }
        Instant now = Instant.now();
        for (Notification item : unread) {
            item.setRead(true);
            item.setReadAt(now);
        }
        notificationRepository.saveAll(unread);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listRecentForAdmin() {
        return notificationRepository.findTop100ByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getRecipientUserId(),
                n.getRecipientEmail(),
                n.getRecipientRole(),
                n.getCategory(),
                n.getTitle(),
                n.getMessage(),
                n.getReferenceType(),
                n.getReferenceId(),
                n.getActionUrl(),
                n.isRead(),
                n.isEmailSent(),
                n.getCreatedAt(),
                n.getReadAt()
        );
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
