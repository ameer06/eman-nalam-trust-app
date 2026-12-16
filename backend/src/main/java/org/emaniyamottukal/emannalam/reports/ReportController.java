package org.emaniyamottukal.emannalam.reports;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.emaniyamottukal.emannalam.reports.ReportDtos.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Reports & Dashboard", description = "Aggregated trust dashboard metrics, financial ledger summaries, and welfare statistics")
public class ReportController {
    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/dashboard/summary")
    @Operation(summary = "Get aggregated trust dashboard summary")
    public DashboardSummaryDto summary() {
        return reportService.getDashboardSummary();
    }

    @GetMapping("/reports/overview")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get comprehensive Trust overview KPIs (Admin only)")
    public TrustOverviewReportDto overviewReport() {
        return reportService.getOverviewReport();
    }

    @GetMapping("/reports/financial")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get fund-by-fund financial and subscription collection breakdown (Admin only)")
    public FinancialReportDto financialReport() {
        return reportService.getFinancialReport();
    }

    @GetMapping("/reports/welfare")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get welfare assistance status counts and disbursement totals (Admin only)")
    public WelfareStatisticsDto welfareReport() {
        return reportService.getWelfareReport();
    }
}
