package org.emaniyamottukal.emannalam.auth;

import org.emaniyamottukal.emannalam.auth.AuthDtos.AuthResponse;
import org.emaniyamottukal.emannalam.auth.AuthDtos.LoginRequest;
import org.emaniyamottukal.emannalam.auth.AuthDtos.RegisterRequest;
import org.emaniyamottukal.emannalam.common.config.JwtService;
import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.DuplicateResourceException;
import org.emaniyamottukal.emannalam.users.UserAccount;
import org.emaniyamottukal.emannalam.users.UserAccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserAccountRepository userRepo;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService("unit-test-jwt-secret-minimum-32-chars-ok", 3600000);
        authService = new AuthService(userRepo, passwordEncoder, jwtService);
    }

    @Test
    void loginReturnsJwtTokenForValidEnabledUser() {
        UserAccount account = new UserAccount();
        account.setId("usr-1");
        account.setEmail("member@example.org");
        account.setFullName("Mohamed Yusuf");
        account.setRole("MEMBER");
        account.setEnabled(true);
        account.setPasswordHash(passwordEncoder.encode("SecretPass123"));

        when(userRepo.findByEmailIgnoreCase("member@example.org")).thenReturn(Optional.of(account));

        AuthResponse res = authService.login(new LoginRequest("member@example.org", "SecretPass123"));

        assertNotNull(res.token());
        assertEquals("member@example.org", jwtService.extractEmail(res.token()));
        assertEquals("MEMBER", res.role());
    }

    @Test
    void loginRejectsWrongPasswordOrDisabledAccount() {
        UserAccount disabled = new UserAccount();
        disabled.setEmail("disabled@example.org");
        disabled.setEnabled(false);
        disabled.setPasswordHash(passwordEncoder.encode("SecretPass123"));

        when(userRepo.findByEmailIgnoreCase("disabled@example.org")).thenReturn(Optional.of(disabled));

        assertThrows(
            BadCredentialsException.class,
            () -> authService.login(new LoginRequest("disabled@example.org", "SecretPass123"))
        );
    }

    @Test
    void registerCreatesDonorAccountAndPreventsSelfAdminSignup() {
        when(userRepo.existsByEmailIgnoreCase("newdonor@example.org")).thenReturn(false);
        when(userRepo.save(any(UserAccount.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse res = authService.register(new RegisterRequest(
            "Amina Begum",
            null,
            "newdonor@example.org",
            "StrongPass!2026",
            "DONOR"
        ));

        assertEquals("DONOR", res.role());
        assertFalse(res.token().isBlank());

        assertThrows(
            BusinessValidationException.class,
            () -> authService.register(new RegisterRequest(
                "Rogue Admin", null, "rogue@example.org", "StrongPass!2026", "ADMIN"
            ))
        );
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepo.existsByEmailIgnoreCase("dup@example.org")).thenReturn(true);

        assertThrows(
            DuplicateResourceException.class,
            () -> authService.register(new RegisterRequest(
                "Dup User", null, "dup@example.org", "StrongPass!2026", "MEMBER"
            ))
        );
    }
}
