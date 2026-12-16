package org.emaniyamottukal.emannalam.subscriptions;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public final class SubscriptionDtos {
    private SubscriptionDtos() {}

    public record CreateSubscriptionRequest(
        @NotBlank(message = "Member code is required") String memberCode,
        @NotBlank(message = "Member name is required") String memberName,
        @NotBlank(message = "Billing period is required") String period,
        @NotBlank(message = "Subscription plan is required") String plan,
        @Positive(message = "Amount must be positive") long amountInr,
        @NotBlank(message = "Due date is required") String dueDate
    ) {}

    public record PaySubscriptionRequest(
        String paymentMethod
    ) {}

    public record SubscriptionResponse(
        String id,
        String memberCode,
        String memberName,
        String period,
        String plan,
        long amountInr,
        String dueDate,
        String paidDate,
        String receiptNo,
        String paymentMethod,
        String status
    ) {
        public static SubscriptionResponse fromEntity(SubscriptionEntity s) {
            return new SubscriptionResponse(
                s.getId(),
                s.getMemberCode(),
                s.getMemberName(),
                s.getPeriod(),
                s.getPlan(),
                s.getAmountInr(),
                s.getDueDate(),
                s.getPaidDate(),
                s.getReceiptNo(),
                s.getPaymentMethod(),
                s.getStatus()
            );
        }
    }
}
