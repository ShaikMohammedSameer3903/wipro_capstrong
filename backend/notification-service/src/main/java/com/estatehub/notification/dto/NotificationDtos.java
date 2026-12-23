package com.estatehub.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class NotificationDtos {

    private NotificationDtos() {
    }

    public record CreateNotificationRequest(
            @NotNull(message = "Recipient user ID is required.")
            Long recipientUserId,

            @Size(max = 255)
            String recipientEmail,

            @Size(max = 30)
            String recipientRole,

            @NotBlank(message = "Category is required.")
            @Size(max = 50)
            String category,

            @NotBlank(message = "Title is required.")
            @Size(max = 200)
            String title,

            @NotBlank(message = "Message is required.")
            @Size(max = 2000)
            String message,

            @Size(max = 50)
            String referenceType,

            Long referenceId,

            @Size(max = 255)
            String actionUrl,

            boolean sendEmail,

            @Size(max = 120)
            String idempotencyKey
    ) {
    }

    public record NotificationResponse(
            Long id,
            Long recipientUserId,
            String recipientEmail,
            String recipientRole,
            String category,
            String title,
            String message,
            String referenceType,
            Long referenceId,
            String actionUrl,
            boolean read,
            boolean emailSent,
            Instant createdAt,
            Instant readAt
    ) {
    }

    public record UnreadCountResponse(long unreadCount) {
    }
}
