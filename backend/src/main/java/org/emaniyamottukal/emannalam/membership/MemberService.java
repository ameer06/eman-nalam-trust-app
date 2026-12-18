package org.emaniyamottukal.emannalam.membership;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.DuplicateResourceException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.membership.MemberDtos.CreateMemberRequest;
import org.emaniyamottukal.emannalam.membership.MemberDtos.DigitalCardResponse;
import org.emaniyamottukal.emannalam.membership.MemberDtos.MemberResponse;
import org.emaniyamottukal.emannalam.membership.MemberDtos.UpdateMemberRequest;
import org.emaniyamottukal.emannalam.users.Role;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class MemberService {
    private final MemberRepository memberRepo;

    public MemberService(MemberRepository memberRepo) {
        this.memberRepo = memberRepo;
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> listMembers(String status, String query) {
        return listMembersForUser(status, query, null, true);
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> listMembersForUser(
        String status,
        String query,
        String callerEmail,
        boolean isAdmin
    ) {
        String normalizedStatus = status != null ? status.trim().toUpperCase() : null;
        String normalizedQuery = query != null ? query.trim().toLowerCase() : null;

        return memberRepo.findAll().stream()
            .filter(m -> normalizedStatus == null || normalizedStatus.isEmpty()
                || normalizedStatus.equalsIgnoreCase(m.getStatus()))
            .filter(m -> normalizedQuery == null || normalizedQuery.isEmpty()
                || m.getFullName().toLowerCase().contains(normalizedQuery)
                || m.getMembershipCode().toLowerCase().contains(normalizedQuery)
                || m.getCity().toLowerCase().contains(normalizedQuery))
            .map(m -> {
                MemberResponse raw = MemberResponse.fromEntity(m);
                boolean isOwner = callerEmail != null && callerEmail.equalsIgnoreCase(m.getEmail());
                if (isAdmin || isOwner) {
                    return raw;
                }
                return new MemberResponse(
                    raw.id(),
                    raw.membershipCode(),
                    raw.fullName(),
                    raw.fullNameTa(),
                    raw.role(),
                    raw.tier(),
                    raw.status(),
                    raw.city(),
                    raw.cityTa(),
                    "Protected",
                    "protected@member",
                    "Protected",
                    "Protected",
                    "Protected",
                    raw.joinedDate(),
                    raw.validUntil(),
                    raw.bloodGroup(),
                    raw.subscriptionStanding()
                );
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public MemberResponse getMember(String id) {
        return MemberResponse.fromEntity(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public DigitalCardResponse getDigitalCard(String id) {
        MemberEntity m = findOrThrow(id);
        String qrPayload = String.format(
            "EMAN-NALAM|%s|%s|%s|%s",
            m.getMembershipCode(),
            m.getFullName(),
            m.getStatus(),
            m.getValidUntil()
        );
        return new DigitalCardResponse(
            m.getId(),
            m.getMembershipCode(),
            m.getFullName(),
            m.getFullNameTa(),
            m.getRole(),
            m.getTier(),
            m.getStatus(),
            m.getCity(),
            m.getValidUntil(),
            m.getBloodGroup(),
            qrPayload
        );
    }

    @Transactional
    public MemberResponse createMember(CreateMemberRequest req) {
        String email = req.email().trim().toLowerCase();
        if (memberRepo.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Member already registered with email: " + email);
        }
        Role role = Role.fromCode(req.role())
            .orElseThrow(() -> new BusinessValidationException("Unsupported role: " + req.role()));

        MemberEntity entity = new MemberEntity();
        entity.setId("mem-" + UUID.randomUUID().toString().substring(0, 8));
        entity.setMembershipCode("EM-MEM-" + (530 + memberRepo.count()));
        entity.setFullName(req.fullName().trim());
        entity.setFullNameTa(
            req.fullNameTa() != null && !req.fullNameTa().isBlank()
                ? req.fullNameTa().trim()
                : req.fullName().trim()
        );
        entity.setRole(role.name());
        entity.setTier(req.tier().trim().toUpperCase());
        entity.setStatus("VERIFIED");
        entity.setCity(req.city().trim());
        entity.setCityTa(
            req.cityTa() != null && !req.cityTa().isBlank()
                ? req.cityTa().trim()
                : req.city().trim()
        );
        entity.setPhone(req.phone().trim());
        entity.setEmail(email);
        if (req.address() != null && !req.address().isBlank()) {
            entity.setAddress(req.address().trim());
        }
        if (req.emergencyContactName() != null && !req.emergencyContactName().isBlank()) {
            entity.setEmergencyContactName(req.emergencyContactName().trim());
        }
        if (req.emergencyContactPhone() != null && !req.emergencyContactPhone().isBlank()) {
            entity.setEmergencyContactPhone(req.emergencyContactPhone().trim());
        }
        entity.setJoinedDate(LocalDate.now().toString());
        entity.setValidUntil(LocalDate.now().plusYears(1).toString());
        entity.setBloodGroup(
            req.bloodGroup() != null && !req.bloodGroup().isBlank()
                ? req.bloodGroup().trim().toUpperCase()
                : "O+"
        );
        entity.setSubscriptionStanding("CURRENT");
        return MemberResponse.fromEntity(memberRepo.save(entity));
    }

    @Transactional
    public MemberResponse updateMember(String id, UpdateMemberRequest req) {
        MemberEntity member = findOrThrow(id);
        member.setFullName(req.fullName().trim());
        if (req.fullNameTa() != null && !req.fullNameTa().isBlank()) {
            member.setFullNameTa(req.fullNameTa().trim());
        }
        member.setTier(req.tier().trim().toUpperCase());
        member.setCity(req.city().trim());
        if (req.cityTa() != null && !req.cityTa().isBlank()) {
            member.setCityTa(req.cityTa().trim());
        }
        member.setPhone(req.phone().trim());
        if (req.address() != null && !req.address().isBlank()) {
            member.setAddress(req.address().trim());
        }
        if (req.emergencyContactName() != null && !req.emergencyContactName().isBlank()) {
            member.setEmergencyContactName(req.emergencyContactName().trim());
        }
        if (req.emergencyContactPhone() != null && !req.emergencyContactPhone().isBlank()) {
            member.setEmergencyContactPhone(req.emergencyContactPhone().trim());
        }
        if (req.bloodGroup() != null && !req.bloodGroup().isBlank()) {
            member.setBloodGroup(req.bloodGroup().trim().toUpperCase());
        }
        return MemberResponse.fromEntity(memberRepo.save(member));
    }

    @Transactional
    public MemberResponse verifyMember(String id) {
        MemberEntity member = findOrThrow(id);
        member.setStatus("VERIFIED");
        return MemberResponse.fromEntity(memberRepo.save(member));
    }

    @Transactional
    public MemberResponse rejectMember(String id) {
        MemberEntity member = findOrThrow(id);
        member.setStatus("INACTIVE");
        return MemberResponse.fromEntity(memberRepo.save(member));
    }

    private MemberEntity findOrThrow(String id) {
        return memberRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + id));
    }
}
