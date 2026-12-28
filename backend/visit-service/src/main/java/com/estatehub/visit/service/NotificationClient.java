package com.estatehub.visit.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Component
public class NotificationClient {

    private static final Logger log = LoggerFactory.getLogger(NotificationClient.class);

    private final RestTemplate restTemplate;
    private final String notificationBaseUrl;
    private final String internalSecret;
    private final ObjectProvider<KafkaTemplate<String, String>> kafkaTemplateProvider;
    private final ObjectMapper objectMapper;
    private final boolean kafkaEnabled;
    private final String notificationsTopic;
    private final ObjectProvider<DiscoveryClient> discoveryClientProvider;

    public NotificationClient(
            String notificationBaseUrl,
            String internalSecret,
            ObjectProvider<KafkaTemplate<String, String>> kafkaTemplateProvider,
            ObjectMapper objectMapper,
            boolean kafkaEnabled,
            String notificationsTopic
    ) {
        this(notificationBaseUrl, internalSecret, kafkaTemplateProvider, objectMapper, kafkaEnabled, notificationsTopic, null);
    }

    @Autowired
    public NotificationClient(
            @Value("${estatehub.notification.url:http://localhost:9007}") String notificationBaseUrl,
            @Value("${estatehub.internal.secret:estatehub-internal-service-dev-key}") String internalSecret,
            ObjectProvider<KafkaTemplate<String, String>> kafkaTemplateProvider,
            ObjectMapper objectMapper,
            @Value("${estatehub.kafka.enabled:false}") boolean kafkaEnabled,
            @Value("${estatehub.kafka.topics.notifications:estatehub.notifications}") String notificationsTopic,
            ObjectProvider<DiscoveryClient> discoveryClientProvider
    ) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(2000);
        this.restTemplate = new RestTemplate(factory);
        this.notificationBaseUrl = notificationBaseUrl;
        this.internalSecret = internalSecret;
        this.kafkaTemplateProvider = kafkaTemplateProvider;
        this.objectMapper = objectMapper;
        this.kafkaEnabled = kafkaEnabled;
        this.notificationsTopic = notificationsTopic;
        this.discoveryClientProvider = discoveryClientProvider;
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

        if (kafkaEnabled && trySendViaKafka(recipientUserId, body)) {
            return;
        }

        sendViaRest(recipientUserId, body);
    }

    private boolean trySendViaKafka(Long recipientUserId, Map<String, Object> body) {
        KafkaTemplate<String, String> kafkaTemplate = kafkaTemplateProvider.getIfAvailable();
        if (kafkaTemplate == null) {
            return false;
        }
        try {
            String payload = objectMapper.writeValueAsString(body);
            kafkaTemplate.send(notificationsTopic, String.valueOf(recipientUserId), payload)
                    .get(2, TimeUnit.SECONDS);
            return true;
        } catch (JsonProcessingException ex) {
            log.warn("Unable to serialize visit notification for user {}: {}", recipientUserId, ex.getMessage());
            return false;
        } catch (Exception ex) {
            log.warn("Kafka publish failed for user {} (falling back to REST): {}", recipientUserId, ex.getMessage());
            return false;
        }
    }

    private void sendViaRest(Long recipientUserId, Map<String, Object> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Internal-Secret", internalSecret);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        String endpoint = resolveNotificationBaseUrl() + "/api/notifications/internal";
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

    private String resolveNotificationBaseUrl() {
        if (discoveryClientProvider != null) {
            DiscoveryClient discoveryClient = discoveryClientProvider.getIfAvailable();
            if (discoveryClient != null) {
                List<ServiceInstance> instances = discoveryClient.getInstances("notification-service");
                if (instances != null && !instances.isEmpty()) {
                    return instances.get(0).getUri().toString();
                }
            }
        }
        return notificationBaseUrl;
    }
}
