package com.estatehub.enquiry.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * Publishes enquiry notification events asynchronously via Apache Kafka when enabled.
 */
@Component
public class NotificationEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(NotificationEventPublisher.class);

    private final ObjectProvider<KafkaTemplate<String, String>> kafkaTemplateProvider;
    private final ObjectMapper objectMapper;
    private final boolean kafkaEnabled;
    private final String notificationsTopic;

    public NotificationEventPublisher(
            ObjectProvider<KafkaTemplate<String, String>> kafkaTemplateProvider,
            ObjectMapper objectMapper,
            @Value("${estatehub.kafka.enabled:false}") boolean kafkaEnabled,
            @Value("${estatehub.kafka.topics.notifications:estatehub.notifications}") String notificationsTopic
    ) {
        this.kafkaTemplateProvider = kafkaTemplateProvider;
        this.objectMapper = objectMapper;
        this.kafkaEnabled = kafkaEnabled;
        this.notificationsTopic = notificationsTopic;
    }

    public void publishEnquiryNotification(
            Long recipientUserId,
            String recipientEmail,
            String recipientRole,
            String category,
            String title,
            String message,
            Long enquiryId,
            String actionUrl,
            String idempotencyKey
    ) {
        if (!kafkaEnabled || recipientUserId == null) {
            return;
        }
        KafkaTemplate<String, String> kafkaTemplate = kafkaTemplateProvider.getIfAvailable();
        if (kafkaTemplate == null) {
            return;
        }

        Map<String, Object> body = new HashMap<>();
        body.put("recipientUserId", recipientUserId);
        body.put("recipientEmail", recipientEmail);
        body.put("recipientRole", recipientRole);
        body.put("category", category);
        body.put("title", title);
        body.put("message", message);
        body.put("referenceType", "ENQUIRY");
        body.put("referenceId", enquiryId);
        body.put("actionUrl", actionUrl);
        body.put("sendEmail", recipientEmail != null && !recipientEmail.isBlank());
        body.put("idempotencyKey", idempotencyKey);

        try {
            String payload = objectMapper.writeValueAsString(body);
            kafkaTemplate.send(notificationsTopic, String.valueOf(recipientUserId), payload)
                    .get(2, TimeUnit.SECONDS);
        } catch (Exception ex) {
            log.warn("Kafka enquiry notification publish failed for user {}: {}", recipientUserId, ex.getMessage());
        }
    }
}
