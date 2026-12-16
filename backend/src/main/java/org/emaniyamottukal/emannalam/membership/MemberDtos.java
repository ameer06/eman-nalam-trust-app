package org.emaniyamottukal.emannalam.membership;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class MemberDtos {
    private MemberDtos() {}

    public record CreateMemberRequest(
        @NotBlank(message = "Full name is required") String fullName,
        String fullNameTa,
        @NotBlank(message = "Role is required") String role,
        @NotBlank(message = "Membership tier is required") String tier,
        @NotBlank(message = "City is required") String city,
        String cityTa,
        @NotBlank(message = "Phone is required") String phone,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
        String bloodGroup
    ) {}

    public record UpdateMemberRequest(
        @NotBlank(message = "Full name is required") String fullName,
        String fullNameTa,
        @NotBlank(message = "Tier is required") String tier,
        @NotBlank(message = "City is required") String city,
        String cityTa,
        @NotBlank(message = "Phone is required") String phone,
        String bloodGroup
    ) {}

    public record MemberResponse(
        String id,
        String membershipCode,
        String fullName,
        String fullNameTa,
        String role,
        String tier,
        String status,
        String city,
        String cityTa,
        String phone,
        String email,
        String joinedDate,
        String validUntil,
        String bloodGroup,
        String subscriptionStanding
    ) {
        public static MemberResponse fromEntity(MemberEntity m) {
            return new MemberResponse(
                m.getId(),
                m.getMembershipCode(),
                m.getFullName(),
                m.getFullNameTa(),
                m.getRole(),
                m.getTier(),
                m.getStatus(),
                m.getCity(),
                m.getCityTa(),
                m.getPhone(),
                m.getEmail(),
                m.getJoinedDate(),
                m.getValidUntil(),
                m.getBloodGroup(),
                m.getSubscriptionStanding()
            );
        }
    }

    public record DigitalCardResponse(
        String memberId,
        String membershipCode,
        String fullName,
        String fullNameTa,
        String role,
        String tier,
        String status,
        String city,
        String validUntil,
        String bloodGroup,
        String qrPayload
    ) {}
}
