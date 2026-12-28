package com.estatehub.notification.service;

import com.estatehub.notification.dto.NotificationDtos.CreateNotificationRequest;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Consumes notification events from Apache Kafka and delegates to NotificationDomainService
 * for idempotent persistence, optional email delivery, and live WebSocket push.
 */
@Component
@ConditionalOnProperty(name = "estatehub.kafka.enabled", havingValue = "true")
public class NotificationEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(NotificationEventConsumer.class);

    private final NotificationDomainService notificationService;
    private final ObjectMapper objectMapper;

    public NotificationEventConsumer(
            NotificationDomainService notificationService,
            ObjectMapper objectMapper
    ) {
        this.notificationService = notificationService;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(
            topics = "${estatehub.kafka.topics.notifications:estatehub.notifications}",
            groupId = "${spring.kafka.consumer.group-id:notification-service-group}"
    )
    public void onNotificationEvent(String payload) {
        if (payload == null || payload.isBlank()) {
            return;
        }
        try {
            CreateNotificationRequest request = objectMapper.readValue(payload, CreateNotificationRequest.class);
            if (request.recipientUserId() == null || request.title() == null || request.message() == null) {
                log.warn("Ignoring incomplete Kafka notification event: {}", payload);
                return;
            }
            notificationService.createNotification(request);
        } catch (JsonProcessingException ex) {
            log.warn("Ignoring malformed Kafka notification JSON: {}", ex.getMessage());
        }
    }
}
