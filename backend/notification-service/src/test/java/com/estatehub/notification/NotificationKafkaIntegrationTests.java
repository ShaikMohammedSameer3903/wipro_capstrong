package com.estatehub.notification;

import com.estatehub.notification.model.Notification;
import com.estatehub.notification.repository.NotificationRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.MessageListenerContainer;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.kafka.test.utils.ContainerTestUtils;
import org.springframework.test.annotation.DirtiesContext;

import java.time.Duration;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {
        "estatehub.kafka.enabled=true",
        "spring.kafka.listener.auto-startup=true",
        "spring.kafka.consumer.auto-offset-reset=earliest",
        "spring.kafka.bootstrap-servers=${spring.embedded.kafka.brokers}"
})
@EmbeddedKafka(partitions = 3, topics = {"estatehub.notifications"})
@DirtiesContext
class NotificationKafkaIntegrationTests {

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Autowired
    private KafkaListenerEndpointRegistry endpointRegistry;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void consumesKafkaNotificationEventAndPersistsIdempotently() throws Exception {
        for (MessageListenerContainer container : endpointRegistry.getListenerContainers()) {
            ContainerTestUtils.waitForAssignment(container, 3);
        }

        String payload = objectMapper.writeValueAsString(Map.ofEntries(
                Map.entry("recipientUserId", 801L),
                Map.entry("recipientEmail", "kafka-buyer@estatehub.local"),
                Map.entry("recipientRole", "CUSTOMER"),
                Map.entry("category", "VISIT_REQUEST"),
                Map.entry("title", "Kafka Visit Event"),
                Map.entry("message", "Your site visit request was queued via Apache Kafka."),
                Map.entry("referenceType", "VISIT"),
                Map.entry("referenceId", 505L),
                Map.entry("actionUrl", "/customer/visits"),
                Map.entry("sendEmail", false),
                Map.entry("idempotencyKey", "kafka-visit-test-505")
        ));

        kafkaTemplate.send("estatehub.notifications", "801", payload).get();

        Awaitility.await()
                .atMost(Duration.ofSeconds(10))
                .untilAsserted(() -> {
                    Optional<Notification> saved = notificationRepository.findByIdempotencyKey("kafka-visit-test-505");
                    assertThat(saved).isPresent();
                    assertThat(saved.get().getRecipientUserId()).isEqualTo(801L);
                    assertThat(saved.get().getTitle()).isEqualTo("Kafka Visit Event");
                });
    }
}
