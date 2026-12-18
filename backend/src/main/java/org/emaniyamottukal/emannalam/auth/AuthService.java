package org.emaniyamottukal.emannalam.auth;

import org.emaniyamottukal.emannalam.auth.AuthDtos.AuthResponse;
import org.emaniyamottukal.emannalam.auth.AuthDtos.LoginRequest;
import org.emaniyamottukal.emannalam.auth.AuthDtos.RegisterRequest;
import org.emaniyamottukal.emannalam.common.config.JwtService;
import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.DuplicateResourceException;
import org.emaniyamottukal.emannalam.membership.MemberEntity;
import org.emaniyamottukal.emannalam.membership.MemberRepository;
import org.emaniyamottukal.emannalam.users.Role;
import org.emaniyamottukal.emannalam.users.UserAccount;
import org.emaniyamottukal.emannalam.users.UserAccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

@Service
public class AuthService {
    private final UserAccountRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final MemberRepository memberRepo;

    @Autowired
    public AuthService(
        UserAccountRepository userRepo,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        MemberRepository memberRepo
    ) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.memberRepo = memberRepo;
    }

    public AuthService(
        UserAccountRepository userRepo,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this(userRepo, passwordEncoder, jwtService, null);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        UserAccount user = userRepo.findByEmailIgnoreCase(request.email().trim())
            .filter(UserAccount::isEnabled)
            .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return new AuthResponse(token, user.getEmail(), user.getFullName(), user.getRole());
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account already exists with email: " + normalizedEmail);
        }

        Role assignedRole = Role.MEMBER;
        if (request.role() != null && !request.role().isBlank()) {
            assignedRole = Role.fromCode(request.role())
                .orElseThrow(() -> new BusinessValidationException("Unsupported role: " + request.role()));
            if (assignedRole == Role.ADMIN) {
                throw new BusinessValidationException("Self-registration as ADMIN is not permitted");
            }
        }

        UserAccount user = new UserAccount();
        user.setId("usr-" + UUID.randomUUID().toString().substring(0, 8));
        user.setEmail(normalizedEmail);
        user.setFullName(request.fullName().trim());
        user.setFullNameTa(
            request.fullNameTa() != null && !request.fullNameTa().isBlank()
                ? request.fullNameTa().trim()
                : request.fullName().trim()
        );
        user.setRole(assignedRole.name());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setEnabled(true);

        UserAccount saved = userRepo.save(user);

        if (memberRepo != null && !memberRepo.existsByEmailIgnoreCase(normalizedEmail)) {
            MemberEntity member = new MemberEntity();
            member.setId("mem-" + UUID.randomUUID().toString().substring(0, 8));
            String prefix = switch (assignedRole) {
                case VOLUNTEER -> "VOL";
                case DONOR -> "DON";
                case BENEFICIARY -> "BEN";
                default -> "MEM";
            };
            member.setMembershipCode("EM-" + prefix + "-" + (530 + memberRepo.count()));
            member.setFullName(saved.getFullName());
            member.setFullNameTa(saved.getFullNameTa());
            member.setRole(assignedRole.name());
            member.setTier(
                request.tier() != null && !request.tier().isBlank()
                    ? request.tier().trim().toUpperCase()
                    : "REGULAR"
            );
            member.setStatus("PENDING");
            String city = request.city() != null && !request.city().isBlank()
                ? request.city().trim()
                : "Chennai Central";
            member.setCity(city);
            member.setCityTa(city);
            member.setPhone(
                request.phone() != null && !request.phone().isBlank()
                    ? request.phone().trim()
                    : "+91 98400 00000"
            );
            member.setEmail(normalizedEmail);
            if (request.address() != null && !request.address().isBlank()) {
                member.setAddress(request.address().trim());
            }
            if (request.emergencyContactName() != null && !request.emergencyContactName().isBlank()) {
                member.setEmergencyContactName(request.emergencyContactName().trim());
            }
            if (request.emergencyContactPhone() != null && !request.emergencyContactPhone().isBlank()) {
                member.setEmergencyContactPhone(request.emergencyContactPhone().trim());
            }
            member.setJoinedDate(LocalDate.now().toString());
            member.setValidUntil(LocalDate.now().plusYears(1).toString());
            member.setBloodGroup("O+");
            member.setSubscriptionStanding("CURRENT");
            memberRepo.save(member);
        }

        String token = jwtService.generateToken(saved.getEmail(), saved.getRole());
        return new AuthResponse(token, saved.getEmail(), saved.getFullName(), saved.getRole());
    }

    @Transactional(readOnly = true)
    public AuthResponse getCurrentUser(String email) {
        UserAccount user = userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new BadCredentialsException("User not found"));
        return new AuthResponse("", user.getEmail(), user.getFullName(), user.getRole());
    }
}
