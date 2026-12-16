package org.emaniyamottukal.emannalam.users;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.users.UserDtos.UserSummaryDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserAccountRepository userRepo;

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(userRepo);
    }

    @Test
    void updateRoleValidatesRoleAndUpdatesAccount() {
        UserAccount user = new UserAccount();
        user.setId("usr-10");
        user.setEmail("vol@example.org");
        user.setFullName("Aisha Siddiqa");
        user.setRole("MEMBER");
        user.setEnabled(true);

        when(userRepo.findById("usr-10")).thenReturn(Optional.of(user));
        when(userRepo.save(any(UserAccount.class))).thenAnswer(inv -> inv.getArgument(0));

        UserSummaryDto updated = userService.updateRole("usr-10", "volunteer");

        assertEquals("VOLUNTEER", updated.role());
        assertThrows(BusinessValidationException.class, () -> userService.updateRole("usr-10", "SUPERUSER"));
    }

    @Test
    void updateStatusThrowsWhenUserNotFound() {
        when(userRepo.findById("missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> userService.updateStatus("missing", false));
    }

    @Test
    void listSupportedRolesIncludesAllFiveTrustRoles() {
        var roles = userService.listSupportedRoles();
        assertEquals(5, roles.size());
    }
}
