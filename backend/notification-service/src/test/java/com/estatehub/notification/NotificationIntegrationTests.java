package com.estatehub.notification;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Date;
import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class NotificationIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${estatehub.jwt.secret}")
    private String jwtSecret;

    @Value("${estatehub.internal.secret}")
    private String internalSecret;

    private String mintToken(Long userId, String email, List<String> roles) throws Exception {
        byte[] keyBytes = MessageDigest.getInstance("SHA-256").digest(jwtSecret.getBytes(StandardCharsets.UTF_8));
        SecretKey key = Keys.hmacShaKeyFor(keyBytes);
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("email", email)
                .claim("username", "User " + userId)
                .claim("roles", roles)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 600_000))
                .signWith(key)
                .compact();
    }

    @Test
    void internalNotificationCreatesReadsAndEnforcesOwnership() throws Exception {
        Map<String, Object> payload = Map.ofEntries(
                Map.entry("recipientUserId", 701L),
                Map.entry("recipientEmail", "buyer701@estatehub.local"),
                Map.entry("recipientRole", "CUSTOMER"),
                Map.entry("category", "VISIT_CONFIRMATION"),
                Map.entry("title", "Site Visit Confirmed"),
                Map.entry("message", "Your site visit for EH-1001 is confirmed for 10:00 AM."),
                Map.entry("referenceType", "VISIT"),
                Map.entry("referenceId", 99L),
                Map.entry("actionUrl", "/customer/visits"),
                Map.entry("sendEmail", false),
                Map.entry("idempotencyKey", "visit-confirm-99")
        );

        // Unauthorized without internal secret
        mockMvc.perform(post("/api/notifications/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isForbidden());

        // Created with valid internal secret
        String createResponse = mockMvc.perform(post("/api/notifications/internal")
                        .header("X-Internal-Secret", internalSecret)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Site Visit Confirmed"))
                .andReturn().getResponse().getContentAsString();

        Long notificationId = objectMapper.readTree(createResponse).get("id").asLong();

        // Idempotent duplicate returns same ID
        mockMvc.perform(post("/api/notifications/internal")
                        .header("X-Internal-Secret", internalSecret)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(notificationId));

        String recipientToken = mintToken(701L, "buyer701@estatehub.local", List.of("CUSTOMER"));
        String otherToken = mintToken(702L, "other@estatehub.local", List.of("CUSTOMER"));

        mockMvc.perform(get("/api/notifications/my/unread-count")
                        .header("Authorization", "Bearer " + recipientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(1));

        // Another user cannot mark recipient's notification read
        mockMvc.perform(put("/api/notifications/" + notificationId + "/read")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());

        // Recipient marks notification read
        mockMvc.perform(put("/api/notifications/" + notificationId + "/read")
                        .header("Authorization", "Bearer " + recipientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read").value(true));

        mockMvc.perform(get("/api/notifications/my/unread-count")
                        .header("Authorization", "Bearer " + recipientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(0));
    }
}
