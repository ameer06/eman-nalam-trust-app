package org.emaniyamottukal.emannalam.donations;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public final class DonationDtos {
    private DonationDtos() {}

    public record CreateDonationRequest(
        @NotBlank(message = "fundId is required") String fundId,
        @NotBlank(message = "donorName is required") String donorName,
        @Positive(message = "Donation amount must be positive") long amountInr,
        @NotBlank(message = "Payment method is required") String method,
        boolean anonymous
    ) {}

    public record FundResponse(
        String id,
        String category,
        String titleEn,
        String titleTa,
        long targetInr,
        long raisedInr,
        long disbursedInr,
        int beneficiariesCount
    ) {
        public static FundResponse fromEntity(FundEntity f) {
            return new FundResponse(
                f.getId(),
                f.getCategory(),
                f.getTitleEn(),
                f.getTitleTa(),
                f.getTargetInr(),
                f.getRaisedInr(),
                f.getDisbursedInr(),
                f.getBeneficiariesCount()
            );
        }
    }

    public record DonationResponse(
        String id,
        String receiptNo,
        String fundId,
        String fundTitle,
        String category,
        String donorName,
        long amountInr,
        String date,
        String method,
        boolean anonymous
    ) {
        public static DonationResponse fromEntity(DonationEntity d) {
            return new DonationResponse(
                d.getId(),
                d.getReceiptNo(),
                d.getFundId(),
                d.getFundTitle(),
                d.getCategory(),
                d.getDonorName(),
                d.getAmountInr(),
                d.getDate(),
                d.getMethod(),
                d.isAnonymous()
            );
        }
    }

    public record DonationReceiptResponse(
        String receiptNo,
        String organizationName,
        String fundTitle,
        String category,
        String donorName,
        long amountInr,
        String donatedDate,
        String method,
        String verificationNote
    ) {}
}
