package org.emaniyamottukal.emannalam.welfare;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.users.UserAccount;
import org.emaniyamottukal.emannalam.users.UserAccountRepository;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.CreateWelfareRequest;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.UpdateWelfareStatusRequest;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.WelfareResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class WelfareService {
    private static final Set<String> VALID_CATEGORIES = Set.of(
        "EDUCATION", "MEDICAL", "FINANCIAL", "EMERGENCY", "OTHER"
    );
    private static final Set<String> VALID_STATUSES = Set.of(
        "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "DISBURSED"
    );

    private final WelfareApplicationRepository welfareRepo;
    private final UserAccountRepository userRepo;

    @org.springframework.beans.factory.annotation.Autowired
    public WelfareService(
        WelfareApplicationRepository welfareRepo,
        UserAccountRepository userRepo
    ) {
        this.welfareRepo = welfareRepo;
        this.userRepo = userRepo;
    }

    public WelfareService(WelfareApplicationRepository welfareRepo) {
        this(welfareRepo, null);
    }

    @Transactional(readOnly = true)
    public List<WelfareResponse> listApplications(String status, boolean includeSensitive) {
        List<WelfareApplicationEntity> rows = (status != null && !status.isBlank())
            ? welfareRepo.findByStatusIgnoreCase(status.trim())
            : welfareRepo.findAll();

        return rows.stream()
            .map(row -> WelfareResponse.fromEntity(row, includeSensitive))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<WelfareResponse> listApplicationsForUser(
        String status,
        String callerEmail,
        boolean isAdmin,
        boolean isBeneficiary
    ) {
        List<WelfareApplicationEntity> rows = (status != null && !status.isBlank())
            ? welfareRepo.findByStatusIgnoreCase(status.trim())
            : welfareRepo.findAll();

        if (isAdmin) {
            return rows.stream().map(row -> WelfareResponse.fromEntity(row, true)).toList();
        }

        String callerName = (isBeneficiary && userRepo != null && callerEmail != null)
            ? userRepo.findByEmailIgnoreCase(callerEmail).map(UserAccount::getFullName).orElse(null)
            : null;

        return rows.stream()
            .map(row -> {
                boolean isOwner = callerName != null && callerName.equalsIgnoreCase(row.getApplicantName());
                return WelfareResponse.fromEntity(row, isOwner);
            })
            .toList();
    }

    @Transactional
    public WelfareResponse submitApplication(CreateWelfareRequest req) {
        String category = req.category().trim().toUpperCase();
        if (!VALID_CATEGORIES.contains(category)) {
            throw new BusinessValidationException("Unsupported welfare category: " + req.category());
        }

        WelfareApplicationEntity app = new WelfareApplicationEntity();
        app.setId("wel-" + UUID.randomUUID().toString().substring(0, 8));
        app.setCaseCode("EM-WLF-" + LocalDate.now().getYear() + "-" + (105 + welfareRepo.count()));
        app.setApplicantName(req.applicantName().trim());
        app.setCategory(category);
        app.setTitle(req.title().trim());
        app.setDescription(req.description().trim());
        app.setRequestedInr(req.requestedInr());
        app.setCity(req.city().trim());
        app.setSubmittedDate(LocalDate.now().toString());
        app.setStatus("PENDING");
        return WelfareResponse.fromEntity(welfareRepo.save(app), true);
    }

    @Transactional
    public WelfareResponse updateStatus(String id, UpdateWelfareStatusRequest req) {
        String nextStatus = req.status().trim().toUpperCase();
        if (!VALID_STATUSES.contains(nextStatus)) {
            throw new BusinessValidationException("Invalid welfare status: " + req.status());
        }

        WelfareApplicationEntity app = welfareRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Welfare case not found: " + id));

        if (("DISBURSED".equals(app.getStatus()) || "REJECTED".equals(app.getStatus()))
            && "PENDING".equals(nextStatus)) {
            throw new BusinessValidationException("Closed welfare case cannot revert to PENDING");
        }

        app.setStatus(nextStatus);
        if ("APPROVED".equals(nextStatus) || "DISBURSED".equals(nextStatus)) {
            long approvedAmount = req.approvedInr() != null && req.approvedInr() > 0
                ? req.approvedInr()
                : (app.getApprovedInr() != null ? app.getApprovedInr() : app.getRequestedInr());
            app.setApprovedInr(approvedAmount);
        } else if ("REJECTED".equals(nextStatus)) {
            app.setApprovedInr(0L);
        }

        if (req.reviewerNote() != null) {
            app.setReviewerNote(req.reviewerNote().trim());
        }
        return WelfareResponse.fromEntity(welfareRepo.save(app), true);
    }
}
