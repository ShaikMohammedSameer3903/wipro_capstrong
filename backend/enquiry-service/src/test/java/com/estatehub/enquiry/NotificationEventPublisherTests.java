package com.estatehub.enquiry;

import com.estatehub.enquiry.service.NotificationEventPublisher;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

import static org.assertj.core.api.Assertions.assertThat;

class NotificationEventPublisherTests {

    private record SentMessage(String topic, String key, String payload) {
    }

    @Test
    void publishesEnquiryEventWhenKafkaEnabledAndSkipsWhenDisabled() throws Exception {
        List<SentMessage> sent = new ArrayList<>();
        KafkaTemplate<String, String> recordingTemplate = new KafkaTemplate<>(
                new DefaultKafkaProducerFactory<String, String>(Map.of())
        ) {
            @Override
            public CompletableFuture<SendResult<String, String>> send(String topic, String key, String data) {
                sent.add(new SentMessage(topic, key, data));
                return CompletableFuture.completedFuture(null);
            }
        };

        ObjectProvider<KafkaTemplate<String, String>> provider = new ObjectProvider<>() {
            @Override
            public KafkaTemplate<String, String> getObject(Object... args) {
                return recordingTemplate;
            }

            @Override
            public KafkaTemplate<String, String> getIfAvailable() {
                return recordingTemplate;
            }

            @Override
            public KafkaTemplate<String, String> getIfUnique() {
                return recordingTemplate;
            }

            @Override
            public KafkaTemplate<String, String> getObject() {
                return recordingTemplate;
            }
        };

        ObjectMapper mapper = new ObjectMapper();

        NotificationEventPublisher disabled = new NotificationEventPublisher(
                provider, mapper, false, "estatehub.notifications"
        );
        disabled.publishEnquiryNotification(
                5L, "agent@estatehub.local", "AGENT", "ENQUIRY_CREATED",
                "New Enquiry", "Interested", 12L, "/agent/enquiries", "enq-12"
        );
        assertThat(sent).isEmpty();

        NotificationEventPublisher enabled = new NotificationEventPublisher(
                provider, mapper, true, "estatehub.notifications"
        );
        enabled.publishEnquiryNotification(
                5L, "agent@estatehub.local", "AGENT", "ENQUIRY_CREATED",
                "New Enquiry", "Interested", 12L, "/agent/enquiries", "enq-12"
        );

        assertThat(sent).hasSize(1);
        JsonNode json = mapper.readTree(sent.get(0).payload());
        assertThat(json.get("referenceType").asText()).isEqualTo("ENQUIRY");
        assertThat(json.get("referenceId").asLong()).isEqualTo(12L);
        assertThat(json.get("idempotencyKey").asText()).isEqualTo("enq-12");
    }
}
