package org.emaniyamottukal.emannalam.donations;

import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.donations.DonationDtos.CreateDonationRequest;
import org.emaniyamottukal.emannalam.donations.DonationDtos.DonationReceiptResponse;
import org.emaniyamottukal.emannalam.donations.DonationDtos.DonationResponse;
import org.emaniyamottukal.emannalam.donations.DonationDtos.FundResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class DonationService {
    private final FundRepository fundRepo;
    private final DonationRepository donationRepo;

    public DonationService(FundRepository fundRepo, DonationRepository donationRepo) {
        this.fundRepo = fundRepo;
        this.donationRepo = donationRepo;
    }

    @Transactional(readOnly = true)
    public List<FundResponse> listFunds() {
        return fundRepo.findAll().stream()
            .map(FundResponse::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<DonationResponse> listDonations(String category) {
        if (category != null && !category.isBlank()) {
            return donationRepo.findByCategoryIgnoreCase(category.trim()).stream()
                .map(DonationResponse::fromEntity)
                .toList();
        }
        return donationRepo.findAll().stream()
            .map(DonationResponse::fromEntity)
            .toList();
    }

    @Transactional
    public DonationResponse recordDonation(CreateDonationRequest req) {
        FundEntity fund = fundRepo.findById(req.fundId().trim())
            .orElseThrow(() -> new ResourceNotFoundException("Fund not found: " + req.fundId()));
        fund.setRaisedInr(fund.getRaisedInr() + req.amountInr());
        fundRepo.save(fund);

        DonationEntity don = new DonationEntity();
        String id = "don-" + UUID.randomUUID().toString().substring(0, 8);
        don.setId(id);
        don.setReceiptNo("EM-DON-" + LocalDate.now().getYear() + "-" + Math.abs(id.hashCode() % 9000 + 1000));
        don.setFundId(fund.getId());
        don.setFundTitle(fund.getTitleEn());
        don.setCategory(fund.getCategory());
        don.setDonorName(req.anonymous() ? "Well-Wisher" : req.donorName().trim());
        don.setAmountInr(req.amountInr());
        don.setDate(LocalDate.now().toString());
        don.setMethod(req.method().trim().toUpperCase());
        don.setAnonymous(req.anonymous());
        return DonationResponse.fromEntity(donationRepo.save(don));
    }

    @Transactional(readOnly = true)
    public DonationReceiptResponse getReceipt(String id) {
        DonationEntity don = donationRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found: " + id));
        return new DonationReceiptResponse(
            don.getReceiptNo(),
            "Emaniya Mottukal — EMAN NALAM Charitable Trust",
            don.getFundTitle(),
            don.getCategory(),
            don.getDonorName(),
            don.getAmountInr(),
            don.getDate(),
            don.getMethod(),
            "Official digital acknowledgement issued by EMAN NALAM Trust Ledger"
        );
    }
}
