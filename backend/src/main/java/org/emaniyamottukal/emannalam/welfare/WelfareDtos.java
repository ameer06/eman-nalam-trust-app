package org.emaniyamottukal.emannalam.welfare;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public final class WelfareDtos {
    private WelfareDtos() {}

    public record CreateWelfareRequest(
        @NotBlank(message = "Applicant name is required") String applicantName,
        @NotBlank(message = "Category is required") String category,
        @NotBlank(message = "Title is required") String title,
        @NotBlank(message = "Description is required") String description,
        @Positive(message = "Requested amount must be positive") long requestedInr,
        @NotBlank(message = "City is required") String city
    ) {}

    public record UpdateWelfareStatusRequest(
        @NotBlank(message = "Status is required") String status,
        Long approvedInr,
        String reviewerNote
    ) {}

    public record WelfareResponse(
        String id,
        String caseCode,
        String applicantName,
        String category,
        String title,
        String description,
        long requestedInr,
        Long approvedInr,
        String city,
        String submittedDate,
        String status,
        String reviewerNote
    ) {
        public static WelfareResponse fromEntity(WelfareApplicationEntity w, boolean includeSensitive) {
            return new WelfareResponse(
                w.getId(),
                w.getCaseCode(),
                includeSensitive ? w.getApplicantName() : "Protected Beneficiary",
                w.getCategory(),
                w.getTitle(),
                includeSensitive ? w.getDescription() : "Confidential welfare details restricted to Trust Admin and Beneficiary",
                w.getRequestedInr(),
                w.getApprovedInr(),
                w.getCity(),
                w.getSubmittedDate(),
                w.getStatus(),
                includeSensitive ? w.getReviewerNote() : null
            );
        }
    }
}
