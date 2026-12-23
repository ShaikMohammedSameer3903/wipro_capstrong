package com.estatehub.visit;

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
import java.time.DayOfWeek;
import java.time.LocalDate;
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
class VisitIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${estatehub.jwt.secret}")
    private String jwtSecret;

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

    private LocalDate nextWeekday(LocalDate from) {
        LocalDate candidate = from.plusDays(1);
        while (candidate.getDayOfWeek() == DayOfWeek.SUNDAY) {
            candidate = candidate.plusDays(1);
        }
        return candidate;
    }

    @Test
    void visitLifecyclePreventsPastDatesAndOverlapsAndAllowsCancelReschedule() throws Exception {
        String customerToken = mintToken(501L, "buyer501@estatehub.local", List.of("CUSTOMER"));
        String secondCustomerToken = mintToken(502L, "buyer502@estatehub.local", List.of("CUSTOMER"));
        String agentToken = mintToken(1L, "ramesh.agent@estatehub.example.com", List.of("AGENT"));

        LocalDate visitDate = nextWeekday(LocalDate.now().plusDays(1));
        LocalDate secondDate = nextWeekday(visitDate);

        // Past dates are rejected
        mockMvc.perform(post("/api/visits")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "propertyId", 1001L,
                                "propertyCode", "EH-1001",
                                "propertyTitle", "Skyline Residency 2BHK Apartment",
                                "agentId", 1L,
                                "agentName", "Ramesh Babu Koneru",
                                "visitDate", LocalDate.now().minusDays(1).toString(),
                                "slotStart", "10:00"
                        ))))
                .andExpect(status().isBadRequest());

        // Customer schedules a valid visit
        String createJson = mockMvc.perform(post("/api/visits")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("propertyId", 1001L),
                                Map.entry("propertyCode", "EH-1001"),
                                Map.entry("propertyTitle", "Skyline Residency 2BHK Apartment"),
                                Map.entry("propertyCity", "Vijayawada"),
                                Map.entry("propertyLocality", "Benz Circle"),
                                Map.entry("agentId", 1L),
                                Map.entry("agentName", "Ramesh Babu Koneru"),
                                Map.entry("visitDate", visitDate.toString()),
                                Map.entry("slotStart", "10:00"),
                                Map.entry("customerNotes", "Need to inspect parking & EC document"),
                                Map.entry("idempotencyKey", "visit-test-1")
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("REQUESTED"))
                .andReturn().getResponse().getContentAsString();

        Long visitId = objectMapper.readTree(createJson).get("id").asLong();

        // Overlapping booking for same agent & property at same slot returns 409 Conflict
        mockMvc.perform(post("/api/visits")
                        .header("Authorization", "Bearer " + secondCustomerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "propertyId", 1004L,
                                "propertyCode", "EH-1004",
                                "propertyTitle", "Krishna Crest 2BHK",
                                "agentId", 1L,
                                "agentName", "Ramesh Babu Koneru",
                                "visitDate", visitDate.toString(),
                                "slotStart", "10:00"
                        ))))
                .andExpect(status().isConflict());

        // Slot list marks 10:00 as unavailable
        mockMvc.perform(get("/api/visits/slots")
                        .param("agentId", "1")
                        .param("propertyId", "1001")
                        .param("date", visitDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[1].startTime").value("10:00:00"))
                .andExpect(jsonPath("$[1].available").value(false));

        // Agent confirms visit
        mockMvc.perform(put("/api/visits/" + visitId + "/status")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "CONFIRMED",
                                "agentNotes", "See you at Skyline Residency gate."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // Reschedule to secondDate 11:00
        mockMvc.perform(put("/api/visits/" + visitId + "/reschedule")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "visitDate", secondDate.toString(),
                                "slotStart", "11:00",
                                "notes", "Moved to next day morning"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESCHEDULED"));

        // Cancel releases the slot lock
        mockMvc.perform(put("/api/visits/" + visitId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "Schedule conflict"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Cancelled slot becomes bookable again
        mockMvc.perform(post("/api/visits")
                        .header("Authorization", "Bearer " + secondCustomerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "propertyId", 1001L,
                                "propertyCode", "EH-1001",
                                "propertyTitle", "Skyline Residency 2BHK Apartment",
                                "agentId", 1L,
                                "agentName", "Ramesh Babu Koneru",
                                "visitDate", secondDate.toString(),
                                "slotStart", "11:00"
                        ))))
                .andExpect(status().isCreated());
    }

    @Test
    void agentAvailabilityCanBeUpdatedAndCustomerCannotConfirmOwnVisit() throws Exception {
        String customerToken = mintToken(505L, "buyer505@estatehub.local", List.of("CUSTOMER"));
        String otherAgentToken = mintToken(2L, "srilakshmi.agent@estatehub.example.com", List.of("AGENT"));

        mockMvc.perform(put("/api/agent/availability")
                        .header("Authorization", "Bearer " + otherAgentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "rules", List.of(Map.of(
                                        "dayOfWeek", 7,
                                        "startTime", "10:00",
                                        "endTime", "13:00",
                                        "slotDurationMinutes", 60,
                                        "available", true
                                ))
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[6].available").value(true));

        LocalDate visitDate = nextWeekday(LocalDate.now().plusDays(3));
        String created = mockMvc.perform(post("/api/visits")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "propertyId", 1002L,
                                "propertyCode", "EH-1002",
                                "propertyTitle", "Greenfield Enclave 3BHK",
                                "agentId", 2L,
                                "agentName", "Srilakshmi Devi Mandala",
                                "visitDate", visitDate.toString(),
                                "slotStart", "14:00"
                        ))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long visitId = objectMapper.readTree(created).get("id").asLong();

        // Customer cannot confirm own visit
        mockMvc.perform(put("/api/visits/" + visitId + "/status")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "CONFIRMED"))))
                .andExpect(status().isForbidden());
    }
}
