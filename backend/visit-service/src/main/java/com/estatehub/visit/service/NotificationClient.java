package com.estatehub.visit.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component
public class NotificationClient {

    private static final Logger log = LoggerFactory.getLogger(NotificationClient.class);

    private final RestTemplate restTemplate;
    private final String notificationBaseUrl;
    private final String internalSecret;

    public NotificationClient(
            @Value("${estatehub.notification.url:http://localhost:9007}") String notificationBaseUrl,
            @Value("${estatehub.internal.secret:estatehub-internal-service-dev-key}") String internalSecret
    ) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(2000);
        this.restTemplate = new RestTemplate(factory);
        this.notificationBaseUrl = notificationBaseUrl;
        this.internalSecret = internalSecret;
    }

    public void sendVisitNotification(
            Long recipientUserId,
            String recipientEmail,
            String recipientRole,
            String category,
            String title,
            String message,
            Long visitId,
            String actionUrl,
            String idempotencyKey
    ) {
        if (recipientUserId == null) {
            return;
        }
        Map<String, Object> body = new HashMap<>();
        body.put("recipientUserId", recipientUserId);
        body.put("recipientEmail", recipientEmail);
        body.put("recipientRole", recipientRole);
        body.put("category", category);
        body.put("title", title);
        body.put("message", message);
        body.put("referenceType", "VISIT");
        body.put("referenceId", visitId);
        body.put("actionUrl", actionUrl);
        body.put("sendEmail", recipientEmail != null && !recipientEmail.isBlank());
        body.put("idempotencyKey", idempotencyKey);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Internal-Secret", internalSecret);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        String endpoint = notificationBaseUrl + "/api/notifications/internal";
        for (int attempt = 1; attempt <= 2; attempt++) {
            try {
                restTemplate.postForEntity(endpoint, entity, Void.class);
                return;
            } catch (RestClientException ex) {
                if (attempt == 2) {
                    log.warn("Notification dispatch deferred/failed for user {}: {}", recipientUserId, ex.getMessage());
                }
            }
        }
    }
}
