package org.emaniyamottukal.emannalam.membership;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.membership.MemberDtos.CreateMemberRequest;
import org.emaniyamottukal.emannalam.membership.MemberDtos.DigitalCardResponse;
import org.emaniyamottukal.emannalam.membership.MemberDtos.MemberResponse;
import org.emaniyamottukal.emannalam.membership.MemberDtos.UpdateMemberRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/members")
@Tag(name = "Membership", description = "Member directory, onboarding verification, profile updates, and Digital ID cards")
public class MemberController {
    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping
    @Operation(summary = "List or filter trust members (PII contact masked for non-Admin callers)")
    public List<MemberResponse> listAll(
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String query,
        Authentication auth
    ) {
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
            .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        String callerEmail = auth != null ? auth.getName() : null;
        return memberService.listMembersForUser(status, query, callerEmail, isAdmin);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get individual member profile")
    public MemberResponse getOne(@PathVariable String id) {
        return memberService.getMember(id);
    }

    @GetMapping("/{id}/card")
    @Operation(summary = "Generate digital membership ID card payload with QR string")
    public DigitalCardResponse getDigitalCard(@PathVariable String id) {
        return memberService.getDigitalCard(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Register a new trust member (Admin only)")
    public MemberResponse create(@Valid @RequestBody CreateMemberRequest req) {
        return memberService.createMember(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update member profile details (Admin only)")
    public MemberResponse update(
        @PathVariable String id,
        @Valid @RequestBody UpdateMemberRequest req
    ) {
        return memberService.updateMember(id, req);
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Verify and approve a pending member (Admin only)")
    public MemberResponse verify(@PathVariable String id) {
        return memberService.verifyMember(id);
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deactivate or reject a membership application (Admin only)")
    public MemberResponse reject(@PathVariable String id) {
        return memberService.rejectMember(id);
    }
}
