package com.estatehub.enquiry;

import com.fasterxml.jackson.databind.JsonNode;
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
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class EnquiryIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${estatehub.jwt.secret}")
    private String jwtSecret;

    @Test
    void customerSubmitsIdempotentEnquiryAndAssignedAgentUpdatesIt() throws Exception {
        String customerToken = createJwt(101L, "buyer@example.com", "Buyer Vijayawada", List.of("CUSTOMER"));
        String assignedAgentToken = createJwt(1L, "ramesh@example.com", "Ramesh Babu", List.of("AGENT"));
        String otherAgentToken = createJwt(2L, "other@example.com", "Other Agent", List.of("AGENT"));

        Map<String, Object> payload = Map.of(
                "propertyId", 1001,
                "propertyCode", "EH-1001",
                "propertyTitle", "Skyline 2BHK Benz Circle",
                "agentId", 1,
                "agentName", "Ramesh Babu",
                "customerName", "Buyer Vijayawada",
                "customerEmail", "buyer@example.com",
                "customerPhone", "+919876543210",
                "message", "Interested in visiting this 2BHK apartment this weekend.",
                "idempotencyKey", "enq-idem-1001"
        );

        MvcResult first = mockMvc.perform(post("/api/enquiries")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("NEW"))
                .andReturn();

        long enquiryId = objectMapper.readTree(first.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate submission with same idempotencyKey returns the exact same enquiry
        MvcResult duplicate = mockMvc.perform(post("/api/enquiries")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn();
        assertThat(objectMapper.readTree(duplicate.getResponse().getContentAsString()).get("id").asLong())
                .isEqualTo(enquiryId);

        // Customer sees enquiry in /my
        mockMvc.perform(get("/api/enquiries/my").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Unassigned agent cannot update status (403)
        mockMvc.perform(put("/api/enquiries/" + enquiryId + "/status")
                        .header("Authorization", "Bearer " + otherAgentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CONTACTED"))))
                .andExpect(status().isForbidden());

        // Assigned agent updates status + replies
        mockMvc.perform(put("/api/enquiries/" + enquiryId + "/status")
                        .header("Authorization", "Bearer " + assignedAgentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "CONTACTED",
                                "responseText", "Happy to show you the apartment on Saturday."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONTACTED"))
                .andExpect(jsonPath("$.responses[0].responseText").value("Happy to show you the apartment on Saturday."));
    }

    @Test
    void invalidEnquiryReturns400() throws Exception {
        String customerToken = createJwt(101L, "buyer@example.com", "Buyer", List.of("CUSTOMER"));
        mockMvc.perform(post("/api/enquiries")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("message", ""))))
                .andExpect(status().isBadRequest());
    }

    private String createJwt(Long userId, String email, String username, List<String> roles) throws Exception {
        byte[] keyBytes = MessageDigest.getInstance("SHA-256")
                .digest(jwtSecret.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("email", email)
                .claim("username", username)
                .claim("roles", roles)
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(900)))
                .signWith(Keys.hmacShaKeyFor(keyBytes))
                .compact();
    }
}
