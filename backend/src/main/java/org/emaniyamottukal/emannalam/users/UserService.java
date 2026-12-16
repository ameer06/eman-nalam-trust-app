package org.emaniyamottukal.emannalam.users;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.users.UserDtos.RoleDefinitionDto;
import org.emaniyamottukal.emannalam.users.UserDtos.UserSummaryDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
public class UserService {
    private final UserAccountRepository userRepo;

    public UserService(UserAccountRepository userRepo) {
        this.userRepo = userRepo;
    }

    @Transactional(readOnly = true)
    public List<UserSummaryDto> listUsers() {
        return userRepo.findAll().stream()
            .map(UserSummaryDto::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public UserSummaryDto getUserById(String id) {
        UserAccount user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        return UserSummaryDto.fromEntity(user);
    }

    @Transactional(readOnly = true)
    public List<RoleDefinitionDto> listSupportedRoles() {
        return Arrays.stream(Role.values())
            .map(r -> new RoleDefinitionDto(r.name(), r.getDisplayName(), r.getDescription()))
            .toList();
    }

    @Transactional
    public UserSummaryDto updateRole(String id, String rawRole) {
        Role targetRole = Role.fromCode(rawRole)
            .orElseThrow(() -> new BusinessValidationException("Unsupported role: " + rawRole));
        UserAccount user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setRole(targetRole.name());
        return UserSummaryDto.fromEntity(userRepo.save(user));
    }

    @Transactional
    public UserSummaryDto updateStatus(String id, boolean enabled) {
        UserAccount user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setEnabled(enabled);
        return UserSummaryDto.fromEntity(userRepo.save(user));
    }
}
