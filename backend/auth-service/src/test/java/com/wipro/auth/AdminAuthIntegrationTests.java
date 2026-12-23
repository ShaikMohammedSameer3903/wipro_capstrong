package com.wipro.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AdminAuthIntegrationTests {

    @MockBean
    private JavaMailSender javaMailSender;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void seededAdminCanManageUsersAuditLogsAndSettingsWhileCustomerIsForbidden() throws Exception {
        // Customer login must be forbidden from admin endpoints
        String customerLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "customer@estatehub.example.com",
                                "password", "Customer@1234"
                        ))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        String customerToken = objectMapper.readTree(customerLogin).get("accessToken").asText();

        mockMvc.perform(get("/api/auth/admin/users")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Seeded Admin login succeeds
        String adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@estatehub.example.com",
                                "password", "Admin@1234"
                        ))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        String adminToken = objectMapper.readTree(adminLogin).get("accessToken").asText();

        mockMvc.perform(get("/api/auth/admin/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").isNotEmpty());

        mockMvc.perform(get("/api/auth/admin/settings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maxImagesPerProperty").value(10));

        mockMvc.perform(put("/api/auth/admin/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "siteName", "EstateHub Vijayawada",
                                "supportEmail", "support@estatehub.example.com",
                                "requirePropertyApproval", true,
                                "maxImagesPerProperty", 12,
                                "allowAgentRegistration", true,
                                "maintenanceMode", false
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maxImagesPerProperty").value(12));

        mockMvc.perform(get("/api/auth/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].eventType").value("ADMIN_SETTINGS_UPDATED"));
    }
}
