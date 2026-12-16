package org.emaniyamottukal.emannalam.donations;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.donations.DonationDtos.CreateDonationRequest;
import org.emaniyamottukal.emannalam.donations.DonationDtos.DonationReceiptResponse;
import org.emaniyamottukal.emannalam.donations.DonationDtos.DonationResponse;
import org.emaniyamottukal.emannalam.donations.DonationDtos.FundResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Donations & Funds", description = "Charitable trust funds, donation ledger recording, and receipt generation")
public class DonationController {
    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @GetMapping("/funds")
    @Operation(summary = "List trust donation funds (Zakat, Medical, Education, Sadaqah)")
    public List<FundResponse> listFunds() {
        return donationService.listFunds();
    }

    @GetMapping("/donations")
    @Operation(summary = "List donations ledger with optional category filter")
    public List<DonationResponse> listDonations(@RequestParam(required = false) String category) {
        return donationService.listDonations(category);
    }

    @PostMapping("/donations")
    @Operation(summary = "Record a donation, increment fund balance transactionally, and issue a receipt")
    public DonationResponse donate(@Valid @RequestBody CreateDonationRequest req) {
        return donationService.recordDonation(req);
    }

    @GetMapping("/donations/{id}/receipt")
    @Operation(summary = "Retrieve official donation receipt details by donation ID")
    public DonationReceiptResponse getReceipt(@PathVariable String id) {
        return donationService.getReceipt(id);
    }
}
