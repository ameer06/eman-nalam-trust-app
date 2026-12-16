package org.emaniyamottukal.emannalam.welfare;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.CreateWelfareRequest;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.UpdateWelfareStatusRequest;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.WelfareResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/welfare")
@Tag(name = "Welfare Assistance", description = "Beneficiary welfare requests, confidentiality masking, and admin review")
public class WelfareController {
    private final WelfareService welfareService;

    public WelfareController(WelfareService welfareService) {
        this.welfareService = welfareService;
    }

    @GetMapping
    @Operation(summary = "List welfare applications (sensitive details scoped to Admin and owning Beneficiary)")
    public List<WelfareResponse> listAll(
        @RequestParam(required = false) String status,
        Authentication auth
    ) {
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
            .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        boolean isBeneficiary = auth != null && auth.getAuthorities().stream()
            .anyMatch(a -> "ROLE_BENEFICIARY".equals(a.getAuthority()));
        String callerEmail = auth != null ? auth.getName() : null;
        return welfareService.listApplicationsForUser(status, callerEmail, isAdmin, isBeneficiary);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'BENEFICIARY', 'MEMBER')")
    @Operation(summary = "Submit a new welfare assistance application")
    public WelfareResponse submit(@Valid @RequestBody CreateWelfareRequest req) {
        return welfareService.submitApplication(req);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update welfare application status and reviewer remarks (Admin only)")
    public WelfareResponse updateStatus(
        @PathVariable String id,
        @Valid @RequestBody UpdateWelfareStatusRequest req
    ) {
        return welfareService.updateStatus(id, req);
    }
}
