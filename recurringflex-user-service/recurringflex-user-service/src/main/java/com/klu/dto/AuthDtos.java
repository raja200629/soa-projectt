package com.klu.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password,

            @Size(max = 20, message = "Phone number must not exceed 20 characters")
            String phone
    ) {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {
    }

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
            String name,

            @Size(max = 20, message = "Phone number must not exceed 20 characters")
            String phone
    ) {
    }

    public record UserResponse(
            Long id,
            String name,
            String email,
            String phone,
            String role,
            LocalDateTime createdAt
    ) {
    }

    public record LoginResponse(
            String type,
            String token,
            UserResponse user
    ) {
    }

    public record UserStatsResponse(
            long totalUsers,
            long adminUsers,
            long standardUsers
    ) {
    }
}
