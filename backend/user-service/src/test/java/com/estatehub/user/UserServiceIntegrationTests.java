package com.estatehub.user;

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
class UserServiceIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${estatehub.jwt.secret}")
    private String jwtSecret;

    @Test
    void seededVerifiedAgentsArePublic() throws Exception {
        mockMvc.perform(get("/api/agents"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    void customerCanManageProfileFavouritesAndComparisons() throws Exception {
        String custToken = createJwt(201L, "cust@example.com", "Vijayawada Buyer", List.of("CUSTOMER"));

        mockMvc.perform(get("/api/users/me").header("Authorization", "Bearer " + custToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("cust@example.com"));

        Map<String, Object> favPayload = Map.of(
                "propertyId", 1001,
                "propertyCode", "EH-1001",
                "propertyTitle", "Skyline 2BHK",
                "category", "APARTMENT",
                "transactionType", "BUY",
                "price", 4850000,
                "city", "Vijayawada",
                "locality", "Benz Circle"
        );
        mockMvc.perform(post("/api/users/favourites")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(favPayload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.propertyCode").value("EH-1001"));

        mockMvc.perform(get("/api/users/favourites").header("Authorization", "Bearer " + custToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Customer cannot access agent-profile endpoint
        mockMvc.perform(get("/api/users/agent-profile").header("Authorization", "Bearer " + custToken))
                .andExpect(status().isForbidden());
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
