package com.wipro.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.auth.model.PasswordResetToken;
import com.wipro.auth.model.Role;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.PasswordResetTokenRepository;
import com.wipro.auth.repository.RoleRepository;
import com.wipro.auth.repository.UserRepository;
import com.wipro.auth.security.TokenHashUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordResetTokenRepository resetTokenRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Value("${estatehub.jwt.secret}")
    private String jwtSecret;

    @MockBean
    private JavaMailSender javaMailSender;

    @Test
    void registerSucceedsAndPreventsAdminSelfEscalation() throws Exception {
        Map<String, Object> body = Map.of(
                "username", "Srinivas Rao",
                "email", "srinivas@example.com",
                "phone", "+919876543210",
                "role", "ADMIN",
                "password", "StrongPass1@",
                "confirmPassword", "StrongPass1@"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.email").value("srinivas@example.com"))
                .andExpect(jsonPath("$.user.primaryRole").value("CUSTOMER"));
    }

    @Test
    void registerRejectsDuplicateEmail() throws Exception {
        Map<String, Object> body = Map.of(
                "username", "Duplicate User",
                "email", "dup@example.com",
                "password", "StrongPass1@",
                "confirmPassword", "StrongPass1@"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated());

        Map<String, Object> secondBody = Map.of(
                "username", "Another User",
                "email", "dup@example.com",
                "password", "StrongPass1@",
                "confirmPassword", "StrongPass1@"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(secondBody)))
                .andExpect(status().isConflict());
    }

    @Test
    void registrationAllowsSameUsernameForDifferentEmails() throws Exception {
        Map<String, Object> firstUser = Map.of(
                "username", "Sameer Shaik",
                "email", "sameer1@example.com",
                "role", "CUSTOMER",
                "password", "StrongPass1@",
                "confirmPassword", "StrongPass1@"
        );
        Map<String, Object> secondUser = Map.of(
                "username", "Sameer Shaik",
                "email", "sameer2@example.com",
                "role", "AGENT",
                "password", "StrongPass1@",
                "confirmPassword", "StrongPass1@"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(firstUser)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.username").value("Sameer Shaik"))
                .andExpect(jsonPath("$.user.email").value("sameer1@example.com"));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(secondUser)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.username").value("Sameer Shaik"))
                .andExpect(jsonPath("$.user.email").value("sameer2@example.com"));
    }

    @Test
    void loginSucceedsAndRefreshesWithRotation() throws Exception {
        registerTestUser("Anitha Agent", "anitha@example.com", "StrongPass1@", "AGENT");

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "anitha@example.com",
                                "password", "StrongPass1@"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.role").value("AGENT"))
                .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String accessToken = json.get("accessToken").asText();
        Cookie refreshCookie = loginResult.getResponse().getCookie("eh_refresh_token");
        assertThat(refreshCookie).isNotNull();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("anitha@example.com"))
                .andExpect(jsonPath("$.primaryRole").value("AGENT"));

        MvcResult refreshResult = mockMvc.perform(post("/api/auth/refresh")
                        .cookie(refreshCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn();

        Cookie rotatedCookie = refreshResult.getResponse().getCookie("eh_refresh_token");
        assertThat(rotatedCookie).isNotNull();
        assertThat(rotatedCookie.getValue()).isNotEqualTo(refreshCookie.getValue());

        // Reusing old refresh token must fail
        mockMvc.perform(post("/api/auth/refresh")
                        .cookie(refreshCookie))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginReturnsGeneric401ForWrongPasswordAndUnknownEmail() throws Exception {
        registerTestUser("Vijay Customer", "vijay@example.com", "StrongPass1@", "CUSTOMER");

        MvcResult wrongPass = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "vijay@example.com",
                                "password", "WrongPass9!"
                        ))))
                .andExpect(status().isUnauthorized())
                .andReturn();

        MvcResult unknownEmail = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "nobody@example.com",
                                "password", "StrongPass1@"
                        ))))
                .andExpect(status().isUnauthorized())
                .andReturn();

        assertThat(wrongPass.getResponse().getContentAsString())
                .isEqualTo(unknownEmail.getResponse().getContentAsString());
    }

    @Test
    void expiredJwtIsRejectedWith401() throws Exception {
        User user = registerTestUser("Expired User", "expired@example.com", "StrongPass1@", "CUSTOMER");
        byte[] keyBytes = MessageDigest.getInstance("SHA-256")
                .digest(jwtSecret.getBytes(StandardCharsets.UTF_8));
        String expiredJwt = Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(Date.from(Instant.now().minusSeconds(1200)))
                .expiration(Date.from(Instant.now().minusSeconds(60)))
                .signWith(Keys.hmacShaKeyFor(keyBytes))
                .compact();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + expiredJwt))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void roleBasedAuthorizationEnforcesAccessControl() throws Exception {
        registerTestUser("Role Customer", "cust@example.com", "StrongPass1@", "CUSTOMER");
        registerTestUser("Role Agent", "agent@example.com", "StrongPass1@", "AGENT");
        registerTestUser("Role Admin", "admin@example.com", "StrongPass1@", "ADMIN");

        String customerToken = loginAndGetToken("cust@example.com", "StrongPass1@");
        String agentToken = loginAndGetToken("agent@example.com", "StrongPass1@");
        String adminToken = loginAndGetToken("admin@example.com", "StrongPass1@");

        mockMvc.perform(get("/api/auth/role-check/customer").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/auth/role-check/agent").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/auth/role-check/admin").header("Authorization", "Bearer " + agentToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/auth/role-check/agent").header("Authorization", "Bearer " + agentToken))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/auth/role-check/admin").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void passwordResetByTokenUpdatesPasswordAndInvalidatesToken() throws Exception {
        User user = registerTestUser("Reset User", "reset@example.com", "OldPass1@", "CUSTOMER");

        String rawToken = TokenHashUtil.generateOpaqueToken();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUserId(user.getId());
        resetToken.setTokenHash(TokenHashUtil.sha256Hex(rawToken));
        resetToken.setExpiresAt(Instant.now().plusSeconds(600));
        resetToken.setUsed(false);
        resetTokenRepository.save(resetToken);

        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "token", rawToken,
                                "newPassword", "NewStrong2@"
                        ))))
                .andExpect(status().isOk());

        // Single-use token must fail on second attempt
        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "token", rawToken,
                                "newPassword", "AnotherPass3@"
                        ))))
                .andExpect(status().isBadRequest());

        // Login succeeds with new password
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "reset@example.com",
                                "password", "NewStrong2@"
                        ))))
                .andExpect(status().isOk());
    }

    private User registerTestUser(String username, String email, String rawPassword, String roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(new Role(roleName)));
        User user = new User(username, email, passwordEncoder.encode(rawPassword));
        user.setAccountStatus("ACTIVE");
        user.setRoles(new java.util.HashSet<>(Set.of(role)));
        return userRepository.save(user);
    }

    @Test
    void registrationGeneratesVerificationLinkAndFixed3HourSessionMetadata() throws Exception {
        Map<String, Object> body = Map.of(
                "username", "Meera Buyer",
                "email", "meera.verify@example.com",
                "phone", "+919876501234",
                "role", "CUSTOMER",
                "password", "StrongPass1@",
                "confirmPassword", "StrongPass1@"
        );

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.emailVerificationRequired").value(true))
                .andExpect(jsonPath("$.verificationUrl").isNotEmpty())
                .andReturn();

        String verificationUrl = objectMapper.readTree(regResult.getResponse().getContentAsString())
                .get("verificationUrl").asText();
        String token = verificationUrl.substring(verificationUrl.indexOf("token=") + 6);

        mockMvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("token", token))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Email address verified successfully."));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "meera.verify@example.com",
                                "password", "StrongPass1@"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerified").value(true))
                .andExpect(jsonPath("$.loginAt").isNumber())
                .andExpect(jsonPath("$.sessionMaxAgeSeconds").value(10800));
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("accessToken")
                .asText();
    }
}
