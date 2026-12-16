package org.emaniyamottukal.emannalam.users;

import java.util.Arrays;
import java.util.Optional;

public enum Role {
    ADMIN("Trust Administrator", "Complete trust governance, approvals, reporting, and role administration."),
    MEMBER("Trust Member", "Verified trust member with subscription access, events RSVP, and member profile."),
    DONOR("Donor", "Charitable contributor tracking Zakat, Sadaqah, Medical, and Education funds."),
    BENEFICIARY("Welfare Beneficiary", "Applicant submitting and tracking confidential welfare assistance requests."),
    VOLUNTEER("Volunteer", "Field volunteer claiming drives, relief packing, and verification tasks.");

    private final String displayName;
    private final String description;

    Role(String displayName, String description) {
        this.displayName = displayName;
        this.description = description;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getDescription() {
        return description;
    }

    public static Optional<Role> fromCode(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            return Optional.empty();
        }
        String normalized = rawRole.trim().toUpperCase();
        return Arrays.stream(values())
            .filter(r -> r.name().equals(normalized))
            .findFirst();
    }
}
