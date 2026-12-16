package org.emaniyamottukal.emannalam.reports;

import org.emaniyamottukal.emannalam.donations.DonationRepository;
import org.emaniyamottukal.emannalam.donations.FundEntity;
import org.emaniyamottukal.emannalam.donations.FundRepository;
import org.emaniyamottukal.emannalam.events.TrustEventRepository;
import org.emaniyamottukal.emannalam.membership.MemberEntity;
import org.emaniyamottukal.emannalam.membership.MemberRepository;
import org.emaniyamottukal.emannalam.reports.ReportDtos.FinancialReportDto;
import org.emaniyamottukal.emannalam.reports.ReportDtos.TrustOverviewReportDto;
import org.emaniyamottukal.emannalam.reports.ReportDtos.WelfareStatisticsDto;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionEntity;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionRepository;
import org.emaniyamottukal.emannalam.volunteers.VolunteerTaskEntity;
import org.emaniyamottukal.emannalam.volunteers.VolunteerTaskRepository;
import org.emaniyamottukal.emannalam.welfare.WelfareApplicationEntity;
import org.emaniyamottukal.emannalam.welfare.WelfareApplicationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock private MemberRepository memberRepo;
    @Mock private FundRepository fundRepo;
    @Mock private DonationRepository donationRepo;
    @Mock private WelfareApplicationRepository welfareRepo;
    @Mock private SubscriptionRepository subRepo;
    @Mock private TrustEventRepository eventRepo;
    @Mock private VolunteerTaskRepository volunteerRepo;

    private ReportService reportService;

    @BeforeEach
    void setUp() {
        reportService = new ReportService(
            memberRepo, fundRepo, donationRepo, welfareRepo, subRepo, eventRepo, volunteerRepo
        );
    }

    @Test
    void overviewFinancialAndWelfareReportsAggregateCountsCorrectly() {
        MemberEntity m1 = new MemberEntity();
        m1.setStatus("VERIFIED");
        MemberEntity m2 = new MemberEntity();
        m2.setStatus("PENDING");
        when(memberRepo.findAll()).thenReturn(List.of(m1, m2));

        FundEntity f1 = new FundEntity();
        f1.setId("fund-zakat");
        f1.setCategory("ZAKAT");
        f1.setTitleEn("Zakat Pool");
        f1.setTargetInr(500000);
        f1.setRaisedInr(300000);
        f1.setDisbursedInr(120000);
        f1.setBeneficiariesCount(10);
        when(fundRepo.findAll()).thenReturn(List.of(f1));

        SubscriptionEntity s1 = new SubscriptionEntity();
        s1.setStatus("PAID");
        s1.setAmountInr(500);
        SubscriptionEntity s2 = new SubscriptionEntity();
        s2.setStatus("OVERDUE");
        s2.setAmountInr(5500);
        when(subRepo.findAll()).thenReturn(List.of(s1, s2));

        WelfareApplicationEntity w1 = new WelfareApplicationEntity();
        w1.setStatus("PENDING");
        w1.setRequestedInr(12000);
        WelfareApplicationEntity w2 = new WelfareApplicationEntity();
        w2.setStatus("APPROVED");
        w2.setRequestedInr(20000);
        w2.setApprovedInr(18000L);
        when(welfareRepo.findAll()).thenReturn(List.of(w1, w2));

        VolunteerTaskEntity t1 = new VolunteerTaskEntity();
        t1.setStatus("COMPLETED");
        when(volunteerRepo.findAll()).thenReturn(List.of(t1));
        when(donationRepo.count()).thenReturn(2L);
        when(eventRepo.count()).thenReturn(2L);

        TrustOverviewReportDto overview = reportService.getOverviewReport();
        assertEquals(2, overview.totalMembers());
        assertEquals(1, overview.verifiedMembers());
        assertEquals(1, overview.overdueSubscriptionsCount());
        assertEquals(1, overview.completedVolunteerTasks());

        FinancialReportDto financial = reportService.getFinancialReport();
        assertEquals(300000, financial.totalRaisedInr());
        assertEquals(180000, financial.availableBalanceInr());
        assertEquals(500, financial.paidSubscriptionsInr());
        assertEquals(5500, financial.unpaidSubscriptionsInr());

        WelfareStatisticsDto welfare = reportService.getWelfareReport();
        assertEquals(2, welfare.totalApplications());
        assertEquals(1, welfare.pendingCount());
        assertEquals(18000, welfare.totalApprovedInr());
    }
}
