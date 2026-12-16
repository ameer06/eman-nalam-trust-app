package org.emaniyamottukal.emannalam.subscriptions;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.CreateSubscriptionRequest;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.PaySubscriptionRequest;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.SubscriptionResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/subscriptions")
@Tag(name = "Subscriptions", description = "Membership subscription invoices, overdue tracking, and payment receipts")
public class SubscriptionController {
    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    @Operation(summary = "List subscription invoices (all for Admin; own invoices for non-Admin)")
    public List<SubscriptionResponse> listAll(
        @RequestParam(required = false) String status,
        Authentication auth
    ) {
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
            .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        String callerEmail = auth != null ? auth.getName() : null;
        return subscriptionService.listSubscriptionsForUser(status, callerEmail, isAdmin);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new subscription invoice for a member (Admin only)")
    public SubscriptionResponse create(@Valid @RequestBody CreateSubscriptionRequest req) {
        return subscriptionService.createInvoice(req);
    }

    @PostMapping("/{id}/pay")
    @Operation(summary = "Record payment for a DUE or OVERDUE subscription invoice and generate receipt")
    public SubscriptionResponse markPaid(
        @PathVariable String id,
        @RequestBody(required = false) PaySubscriptionRequest req,
        Authentication auth
    ) {
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
            .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        String callerEmail = auth != null ? auth.getName() : null;
        String method = req != null ? req.paymentMethod() : null;
        return subscriptionService.markPaidForUser(id, method, callerEmail, isAdmin);
    }
}
