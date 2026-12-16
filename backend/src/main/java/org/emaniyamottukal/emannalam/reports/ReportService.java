package org.emaniyamottukal.emannalam.reports;

import org.emaniyamottukal.emannalam.donations.DonationRepository;
import org.emaniyamottukal.emannalam.donations.FundEntity;
import org.emaniyamottukal.emannalam.donations.FundRepository;
import org.emaniyamottukal.emannalam.events.TrustEventRepository;
import org.emaniyamottukal.emannalam.membership.MemberRepository;
import org.emaniyamottukal.emannalam.reports.ReportDtos.*;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionEntity;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionRepository;
import org.emaniyamottukal.emannalam.volunteers.VolunteerTaskRepository;
import org.emaniyamottukal.emannalam.welfare.WelfareApplicationEntity;
import org.emaniyamottukal.emannalam.welfare.WelfareApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReportService {
    private final MemberRepository memberRepo;
    private final FundRepository fundRepo;
    private final DonationRepository donationRepo;
    private final WelfareApplicationRepository welfareRepo;
    private final SubscriptionRepository subRepo;
    private final TrustEventRepository eventRepo;
    private final VolunteerTaskRepository volunteerRepo;

    public ReportService(
        MemberRepository memberRepo,
        FundRepository fundRepo,
        DonationRepository donationRepo,
        WelfareApplicationRepository welfareRepo,
        SubscriptionRepository subRepo,
        TrustEventRepository eventRepo,
        VolunteerTaskRepository volunteerRepo
    ) {
        this.memberRepo = memberRepo;
        this.fundRepo = fundRepo;
        this.donationRepo = donationRepo;
        this.welfareRepo = welfareRepo;
        this.subRepo = subRepo;
        this.eventRepo = eventRepo;
        this.volunteerRepo = volunteerRepo;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary() {
        var members = memberRepo.findAll();
        var funds = fundRepo.findAll();
        var welfare = welfareRepo.findAll();
        var subs = subRepo.findAll();

        long verified = members.stream().filter(m -> "VERIFIED".equalsIgnoreCase(m.getStatus())).count();
        long raised = funds.stream().mapToLong(FundEntity::getRaisedInr).sum();
        long disbursed = funds.stream().mapToLong(FundEntity::getDisbursedInr).sum();
        long pendingWelfare = welfare.stream()
            .filter(w -> "PENDING".equalsIgnoreCase(w.getStatus()) || "UNDER_REVIEW".equalsIgnoreCase(w.getStatus()))
            .count();
        long paidSubs = subs.stream().filter(s -> "PAID".equalsIgnoreCase(s.getStatus())).count();

        return new DashboardSummaryDto(
            members.size(),
            verified,
            raised,
            disbursed,
            pendingWelfare,
            paidSubs,
            subs.size()
        );
    }

    @Transactional(readOnly = true)
    public TrustOverviewReportDto getOverviewReport() {
        var members = memberRepo.findAll();
        var funds = fundRepo.findAll();
        var welfare = welfareRepo.findAll();
        var subs = subRepo.findAll();
        var tasks = volunteerRepo.findAll();

        long verifiedMembers = members.stream().filter(m -> "VERIFIED".equalsIgnoreCase(m.getStatus())).count();
        long pendingMembers = members.stream().filter(m -> "PENDING".equalsIgnoreCase(m.getStatus())).count();
        long paidSubs = subs.stream().filter(s -> "PAID".equalsIgnoreCase(s.getStatus())).count();
        long overdueSubs = subs.stream().filter(s -> "OVERDUE".equalsIgnoreCase(s.getStatus())).count();
        long raised = funds.stream().mapToLong(FundEntity::getRaisedInr).sum();
        long disbursed = funds.stream().mapToLong(FundEntity::getDisbursedInr).sum();
        long pendingWelfare = welfare.stream()
            .filter(w -> "PENDING".equalsIgnoreCase(w.getStatus()) || "UNDER_REVIEW".equalsIgnoreCase(w.getStatus()))
            .count();
        long approvedWelfare = welfare.stream()
            .filter(w -> "APPROVED".equalsIgnoreCase(w.getStatus()) || "DISBURSED".equalsIgnoreCase(w.getStatus()))
            .count();
        long completedTasks = tasks.stream().filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus())).count();

        return new TrustOverviewReportDto(
            members.size(),
            verifiedMembers,
            pendingMembers,
            paidSubs,
            overdueSubs,
            raised,
            disbursed,
            donationRepo.count(),
            pendingWelfare,
            approvedWelfare,
            eventRepo.count(),
            tasks.size(),
            completedTasks
        );
    }

    @Transactional(readOnly = true)
    public FinancialReportDto getFinancialReport() {
        List<FundEntity> funds = fundRepo.findAll();
        List<SubscriptionEntity> subs = subRepo.findAll();

        long totalRaised = funds.stream().mapToLong(FundEntity::getRaisedInr).sum();
        long totalDisbursed = funds.stream().mapToLong(FundEntity::getDisbursedInr).sum();
        long paidSubsInr = subs.stream()
            .filter(s -> "PAID".equalsIgnoreCase(s.getStatus()))
            .mapToLong(SubscriptionEntity::getAmountInr)
            .sum();
        long unpaidSubsInr = subs.stream()
            .filter(s -> !"PAID".equalsIgnoreCase(s.getStatus()))
            .mapToLong(SubscriptionEntity::getAmountInr)
            .sum();

        List<FundBreakdownItemDto> fundItems = funds.stream()
            .map(f -> new FundBreakdownItemDto(
                f.getId(),
                f.getCategory(),
                f.getTitleEn(),
                f.getTargetInr(),
                f.getRaisedInr(),
                f.getDisbursedInr(),
                f.getBeneficiariesCount()
            ))
            .toList();

        return new FinancialReportDto(
            totalRaised,
            totalDisbursed,
            Math.max(0L, totalRaised - totalDisbursed),
            paidSubsInr,
            unpaidSubsInr,
            fundItems
        );
    }

    @Transactional(readOnly = true)
    public WelfareStatisticsDto getWelfareReport() {
        List<WelfareApplicationEntity> cases = welfareRepo.findAll();
        long pending = cases.stream().filter(w -> "PENDING".equalsIgnoreCase(w.getStatus())).count();
        long underReview = cases.stream().filter(w -> "UNDER_REVIEW".equalsIgnoreCase(w.getStatus())).count();
        long approved = cases.stream().filter(w -> "APPROVED".equalsIgnoreCase(w.getStatus())).count();
        long rejected = cases.stream().filter(w -> "REJECTED".equalsIgnoreCase(w.getStatus())).count();
        long disbursed = cases.stream().filter(w -> "DISBURSED".equalsIgnoreCase(w.getStatus())).count();
        long requestedInr = cases.stream().mapToLong(WelfareApplicationEntity::getRequestedInr).sum();
        long approvedInr = cases.stream()
            .mapToLong(w -> w.getApprovedInr() != null ? w.getApprovedInr() : 0L)
            .sum();

        return new WelfareStatisticsDto(
            cases.size(),
            pending,
            underReview,
            approved,
            rejected,
            disbursed,
            requestedInr,
            approvedInr
        );
    }
}
