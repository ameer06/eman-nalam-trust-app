package org.emaniyamottukal.emannalam.users;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public final class UserDtos {
    private UserDtos() {}

    public record UserSummaryDto(
        String id,
        String email,
        String fullName,
        String fullNameTa,
        String role,
        boolean enabled,
        Instant createdAt
    ) {
        public static UserSummaryDto fromEntity(UserAccount user) {
            return new UserSummaryDto(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getFullNameTa(),
                user.getRole(),
                user.isEnabled(),
                user.getCreatedAt()
            );
        }
    }

    public record RoleDefinitionDto(
        String code,
        String displayName,
        String description
    ) {}

    public record UpdateUserRoleRequest(
        @NotBlank(message = "role is required") String role
    ) {}

    public record UpdateUserStatusRequest(
        @NotNull(message = "enabled is required") Boolean enabled
    ) {}
}
