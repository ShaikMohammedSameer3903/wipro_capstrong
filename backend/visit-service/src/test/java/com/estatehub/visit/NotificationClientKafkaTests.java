package com.estatehub.visit;

import com.estatehub.visit.service.NotificationClient;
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

class NotificationClientKafkaTests {

    private record SentMessage(String topic, String key, String payload) {
    }

    @Test
    void publishesVisitNotificationToKafkaWhenEnabled() throws Exception {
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
        NotificationClient client = new NotificationClient(
                "http://localhost:19999",
                "secret",
                provider,
                mapper,
                true,
                "estatehub.notifications"
        );

        client.sendVisitNotification(
                10L,
                "agent@estatehub.local",
                "AGENT",
                "VISIT_REQUEST",
                "New Site Visit Request",
                "Customer booked 10:00 AM",
                42L,
                "/agent/visits",
                "visit-req-agent-42"
        );

        assertThat(sent).hasSize(1);
        SentMessage msg = sent.get(0);
        assertThat(msg.topic()).isEqualTo("estatehub.notifications");
        assertThat(msg.key()).isEqualTo("10");

        JsonNode json = mapper.readTree(msg.payload());
        assertThat(json.get("recipientUserId").asLong()).isEqualTo(10L);
        assertThat(json.get("category").asText()).isEqualTo("VISIT_REQUEST");
        assertThat(json.get("idempotencyKey").asText()).isEqualTo("visit-req-agent-42");
    }
}
