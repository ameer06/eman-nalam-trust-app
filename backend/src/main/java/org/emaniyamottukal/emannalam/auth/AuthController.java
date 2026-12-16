package org.emaniyamottukal.emannalam.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.auth.AuthDtos.AuthResponse;
import org.emaniyamottukal.emannalam.auth.AuthDtos.LoginRequest;
import org.emaniyamottukal.emannalam.auth.AuthDtos.RegisterRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "JWT authentication, registration, and current user session")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate with email and password to obtain a JWT token")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new trust user account (Member, Donor, Beneficiary, or Volunteer)")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @GetMapping("/me")
    @Operation(summary = "Return the authenticated user's identity and role")
    public AuthResponse me(Authentication auth) {
        return authService.getCurrentUser(auth.getName());
    }
}
