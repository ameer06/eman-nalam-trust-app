package org.emaniyamottukal.emannalam.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Valid email address is required")
        String email,

        @NotBlank(message = "Password is required")
        String password
    ) {}

    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 160, message = "Full name must be between 2 and 160 characters")
        String fullName,

        String fullNameTa,

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email address is required")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 128, message = "Password must be at least 8 characters")
        String password,

        String role,
        String city,
        String phone,
        String tier,
        String address,
        String emergencyContactName,
        String emergencyContactPhone
    ) {
        public RegisterRequest(
            String fullName,
            String fullNameTa,
            String email,
            String password,
            String role
        ) {
            this(fullName, fullNameTa, email, password, role, null, null, null, null, null, null);
        }
    }

    public record AuthResponse(
        String token,
        String email,
        String fullName,
        String role
    ) {}
}
