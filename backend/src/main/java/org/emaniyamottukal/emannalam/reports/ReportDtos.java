package org.emaniyamottukal.emannalam.reports;

import java.util.List;

public final class ReportDtos {
    private ReportDtos() {}

    public record DashboardSummaryDto(
        long totalMembers,
        long verifiedMembers,
        long totalFundsRaisedInr,
        long totalDisbursedInr,
        long pendingWelfareCount,
        long paidSubscriptionsCount,
        long totalSubscriptionsCount
    ) {}

    public record TrustOverviewReportDto(
        long totalMembers,
        long verifiedMembers,
        long pendingMembers,
        long paidSubscriptionsCount,
        long overdueSubscriptionsCount,
        long totalFundsRaisedInr,
        long totalDisbursedInr,
        long totalDonationsCount,
        long pendingWelfareCount,
        long approvedWelfareCount,
        long upcomingEventsCount,
        long totalVolunteerTasks,
        long completedVolunteerTasks
    ) {}

    public record FundBreakdownItemDto(
        String fundId,
        String category,
        String titleEn,
        long targetInr,
        long raisedInr,
        long disbursedInr,
        int beneficiariesCount
    ) {}

    public record FinancialReportDto(
        long totalRaisedInr,
        long totalDisbursedInr,
        long availableBalanceInr,
        long paidSubscriptionsInr,
        long unpaidSubscriptionsInr,
        List<FundBreakdownItemDto> funds
    ) {}

    public record WelfareStatisticsDto(
        long totalApplications,
        long pendingCount,
        long underReviewCount,
        long approvedCount,
        long rejectedCount,
        long disbursedCount,
        long totalRequestedInr,
        long totalApprovedInr
    ) {}
}
