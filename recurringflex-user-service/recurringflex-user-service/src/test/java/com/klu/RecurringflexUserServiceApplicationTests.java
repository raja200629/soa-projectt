package com.klu;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class RecurringflexUserServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerLoginProfileAndAuthorizationFlow() throws Exception {
        String registerPayload = objectMapper.writeValueAsString(Map.of(
                "name", "Test User",
                "email", "testuser@recurringflex.com",
                "password", "Secret@123",
                "phone", "+91 9000011111"
        ));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("testuser@recurringflex.com"))
                .andExpect(jsonPath("$.role").value("USER"));

        // Duplicate email must return 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isConflict());

        // Unauthenticated profile access must return 401
        mockMvc.perform(get("/api/users/profile"))
                .andExpect(status().isUnauthorized());

        // Login returns JWT
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "testuser@recurringflex.com",
                                "password", "Secret@123"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String userToken = loginJson.get("token").asText();

        // Authenticated user can read & update profile
        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Test User"));

        mockMvc.perform(put("/api/users/profile")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Updated User",
                                "phone", "+91 9888877777"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated User"));

        // Regular USER is forbidden from listing all users
        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());

        // Seeded ADMIN can list all users
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@recurringflex.com",
                                "password", "Admin@123"
                        ))))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}
