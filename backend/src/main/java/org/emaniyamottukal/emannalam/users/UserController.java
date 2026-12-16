package org.emaniyamottukal.emannalam.users;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.users.UserDtos.RoleDefinitionDto;
import org.emaniyamottukal.emannalam.users.UserDtos.UpdateUserRoleRequest;
import org.emaniyamottukal.emannalam.users.UserDtos.UpdateUserStatusRequest;
import org.emaniyamottukal.emannalam.users.UserDtos.UserSummaryDto;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "Users & Roles", description = "Trust user account governance and role management")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all user accounts (Admin only)")
    public List<UserSummaryDto> listUsers() {
        return userService.listUsers();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get user account summary by ID (Admin only)")
    public UserSummaryDto getUser(@PathVariable String id) {
        return userService.getUserById(id);
    }

    @GetMapping("/roles")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List supported platform roles and permissions overview")
    public List<RoleDefinitionDto> listRoles() {
        return userService.listSupportedRoles();
    }

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign a role to an existing user account (Admin only)")
    public UserSummaryDto updateRole(
        @PathVariable String id,
        @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        return userService.updateRole(id, request.role());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Enable or disable a user account (Admin only)")
    public UserSummaryDto updateStatus(
        @PathVariable String id,
        @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return userService.updateStatus(id, request.enabled());
    }
}
