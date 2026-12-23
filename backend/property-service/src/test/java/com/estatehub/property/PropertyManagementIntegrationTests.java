package com.estatehub.property;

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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PropertyManagementIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${estatehub.jwt.secret}")
    private String jwtSecret;

    @Test
    void seededVijayawadaPropertiesAreAccessiblePublicly() throws Exception {
        mockMvc.perform(get("/api/properties"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").value(8));

        mockMvc.perform(get("/api/properties/1001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city").value("Vijayawada"))
                .andExpect(jsonPath("$.locality").value("Benz Circle"))
                .andExpect(jsonPath("$.bedrooms").value(2))
                .andExpect(jsonPath("$.fullAddress").doesNotExist())
                .andExpect(jsonPath("$.pinCode").doesNotExist())
                .andExpect(jsonPath("$.agentEmail").doesNotExist())
                .andExpect(jsonPath("$.documents").isEmpty());

        String customerToken = createJwt(501L, "viewer@example.com", "Viewer", List.of("CUSTOMER"));
        mockMvc.perform(get("/api/properties/1001")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullAddress").isNotEmpty())
                .andExpect(jsonPath("$.pinCode").value("520010"))
                .andExpect(jsonPath("$.documents").isNotEmpty());

        // Case study query: 2BHK Apartment in Vijayawada for Buy within 30L-60L
        mockMvc.perform(get("/api/properties/search")
                        .param("city", "Vijayawada")
                        .param("category", "APARTMENT")
                        .param("bedrooms", "2")
                        .param("transactionType", "BUY")
                        .param("minPrice", "3000000")
                        .param("maxPrice", "6000000")
                        .param("verifiedOnly", "true")
                        .param("sort", "price_asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].propertyCode").value("EH-1001"));
    }

    @Test
    void agentCanCreateUpdateUploadImagesAndAdminApprovesProperty() throws Exception {
        String agentToken = createJwt(501L, "agent501@example.com", "Agent 501", List.of("AGENT"));
        String otherAgentToken = createJwt(502L, "agent502@example.com", "Agent 502", List.of("AGENT"));
        String customerToken = createJwt(601L, "cust601@example.com", "Customer 601", List.of("CUSTOMER"));
        String adminToken = createJwt(701L, "admin701@example.com", "Admin 701", List.of("ADMIN"));

        Map<String, Object> createPayload = buildApartmentPayload("Vijayawada 2BHK Test Flat", 4500000);

        // Customer cannot create property
        mockMvc.perform(post("/api/properties")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createPayload)))
                .andExpect(status().isForbidden());

        // Agent creates property -> PENDING_APPROVAL and docs stay PENDING_VERIFICATION
        MvcResult createResult = mockMvc.perform(post("/api/properties")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createPayload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_APPROVAL"))
                .andExpect(jsonPath("$.measurement.displayUnit").value("SQ_YARDS"))
                .andExpect(jsonPath("$.measurement.normalizedSqft").value(1260.00))
                .andExpect(jsonPath("$.documents[0].verificationStatus").value("PENDING_VERIFICATION"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long propertyId = created.get("id").asLong();

        // Different agent cannot update another agent's property
        mockMvc.perform(put("/api/properties/" + propertyId)
                        .header("Authorization", "Bearer " + otherAgentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createPayload)))
                .andExpect(status().isForbidden());

        // Owner agent updates property
        Map<String, Object> updatedPayload = buildApartmentPayload("Updated 2BHK Benz Circle Flat", 4700000);
        mockMvc.perform(put("/api/properties/" + propertyId)
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated 2BHK Benz Circle Flat"));

        // Upload valid JPEG image
        MockMultipartFile validJpeg = new MockMultipartFile(
                "files", "apartment.jpg", "image/jpeg", new byte[]{1, 2, 3, 4, 5}
        );
        mockMvc.perform(multipart("/api/properties/" + propertyId + "/images")
                        .file(validJpeg)
                        .header("Authorization", "Bearer " + agentToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$[0].cover").value(true));

        // Reject invalid file type
        MockMultipartFile invalidFile = new MockMultipartFile(
                "files", "malware.txt", "text/plain", "not-an-image".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/properties/" + propertyId + "/images")
                        .file(invalidFile)
                        .header("Authorization", "Bearer " + agentToken))
                .andExpect(status().isBadRequest());

        // Non-admin cannot approve
        mockMvc.perform(put("/api/admin/properties/" + propertyId + "/approve")
                        .header("Authorization", "Bearer " + agentToken))
                .andExpect(status().isForbidden());

        // Admin approves -> status becomes ACTIVE and visible publicly
        mockMvc.perform(put("/api/admin/properties/" + propertyId + "/approve")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.verificationStatus").value("VERIFIED"));

        // Sold properties are blocked from public active retrieval
        mockMvc.perform(patch("/api/properties/" + propertyId + "/status")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "SOLD"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SOLD"));

        mockMvc.perform(get("/api/properties/" + propertyId))
                .andExpect(status().isNotFound());
    }

    @Test
    void invalidPropertyPayloadReturns400() throws Exception {
        String agentToken = createJwt(501L, "agent501@example.com", "Agent 501", List.of("AGENT"));
        Map<String, Object> invalidPayload = Map.ofEntries(
                Map.entry("title", ""),
                Map.entry("description", "desc"),
                Map.entry("category", "APARTMENT"),
                Map.entry("transactionType", "BUY"),
                Map.entry("price", -100),
                Map.entry("stateName", "Andhra Pradesh"),
                Map.entry("district", "NTR"),
                Map.entry("city", "Vijayawada"),
                Map.entry("locality", "Patamata"),
                Map.entry("fullAddress", "123 Street"),
                Map.entry("pinCode", "520007")
        );

        mockMvc.perform(post("/api/properties")
                        .header("Authorization", "Bearer " + agentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidPayload)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void homeFit360RanksMatchingVijayawadaPropertiesAndHighlightsVerificationGaps() throws Exception {
        Map<String, Object> requestPayload = Map.ofEntries(
                Map.entry("transactionType", "BUY"),
                Map.entry("maxBudget", 6000000),
                Map.entry("monthlyIncome", 140000),
                Map.entry("category", "APARTMENT"),
                Map.entry("preferredCity", "Vijayawada"),
                Map.entry("preferredLocality", "Benz Circle"),
                Map.entry("minBedrooms", 2),
                Map.entry("minAreaSqft", 1000),
                Map.entry("familyNeedSchools", true),
                Map.entry("familyNeedHospitals", true),
                Map.entry("commuteNeedTransport", true),
                Map.entry("needShopping", true),
                Map.entry("needSecurityAndLift", true),
                Map.entry("preferNegotiable", true),
                Map.entry("strictVerifiedOnly", false)
        );

        mockMvc.perform(post("/api/properties/homefit-360")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations").isArray())
                .andExpect(jsonPath("$.recommendations[0].property.propertyCode").value("EH-1001"))
                .andExpect(jsonPath("$.recommendations[0].suitabilityScore").isNumber())
                .andExpect(jsonPath("$.recommendations[0].breakdown.financialScore").isNumber())
                .andExpect(jsonPath("$.recommendations[0].whyRecommended").isArray())
                .andExpect(jsonPath("$.recommendations[0].verificationHighlights").isArray());

        mockMvc.perform(post("/api/properties/1001/homefit-360")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.property.propertyCode").value("EH-1001"))
                .andExpect(jsonPath("$.fitTier").isString())
                .andExpect(jsonPath("$.disclaimer").isString());
    }

    private Map<String, Object> buildApartmentPayload(String title, int price) {
        return Map.ofEntries(
                Map.entry("title", title),
                Map.entry("description", "Spacious 2BHK apartment in Vijayawada."),
                Map.entry("category", "APARTMENT"),
                Map.entry("transactionType", "BUY"),
                Map.entry("price", price),
                Map.entry("negotiable", true),
                Map.entry("stateName", "Andhra Pradesh"),
                Map.entry("district", "NTR"),
                Map.entry("city", "Vijayawada"),
                Map.entry("locality", "Benz Circle"),
                Map.entry("fullAddress", "MG Road, Benz Circle, Vijayawada"),
                Map.entry("pinCode", "520010"),
                Map.entry("bedrooms", 2),
                Map.entry("bathrooms", 2),
                Map.entry("measurement", Map.of(
                        "displayUnit", "SQ_YARDS",
                        "superBuiltUpArea", 140
                )),
                Map.entry("documents", List.of(Map.of(
                        "documentType", "SALE_DEED",
                        "documentName", "Sale Deed",
                        "uploaded", true,
                        "verificationStatus", "VERIFIED" // Server must override to PENDING_VERIFICATION
                ))),
                Map.entry("ownershipRecord", Map.of(
                        "ownershipHistoryAvailable", true,
                        "newlyDeveloped", false,
                        "previousTransfersCount", 1
                ))
        );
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
