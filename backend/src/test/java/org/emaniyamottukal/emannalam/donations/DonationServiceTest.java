package org.emaniyamottukal.emannalam.donations;

import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.donations.DonationDtos.CreateDonationRequest;
import org.emaniyamottukal.emannalam.donations.DonationDtos.DonationReceiptResponse;
import org.emaniyamottukal.emannalam.donations.DonationDtos.DonationResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DonationServiceTest {

    @Mock
    private FundRepository fundRepo;

    @Mock
    private DonationRepository donationRepo;

    private DonationService donationService;

    @BeforeEach
    void setUp() {
        donationService = new DonationService(fundRepo, donationRepo);
    }

    @Test
    void recordDonationIncrementsFundAndMasksAnonymousDonor() {
        FundEntity zakat = new FundEntity();
        zakat.setId("fund-zakat");
        zakat.setCategory("ZAKAT");
        zakat.setTitleEn("Zakat Al-Mal Assistance Pool");
        zakat.setRaisedInr(100000);

        when(fundRepo.findById("fund-zakat")).thenReturn(Optional.of(zakat));
        when(fundRepo.save(any(FundEntity.class))).thenAnswer(inv -> inv.getArgument(0));
        when(donationRepo.save(any(DonationEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        DonationResponse res = donationService.recordDonation(new CreateDonationRequest(
            "fund-zakat", "Dr. Fathima Beevi", 15000, "upi", true
        ));

        assertEquals(115000, zakat.getRaisedInr());
        assertEquals("Well-Wisher", res.donorName());
        assertEquals("UPI", res.method());
        assertTrue(res.receiptNo().startsWith("EM-DON-"));
    }

    @Test
    void recordDonationAndReceiptThrowWhenNotFound() {
        when(fundRepo.findById("missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> donationService.recordDonation(
            new CreateDonationRequest("missing", "Donor", 500, "UPI", false)
        ));

        DonationEntity saved = new DonationEntity();
        saved.setId("don-1");
        saved.setReceiptNo("EM-DON-2026-1001");
        saved.setFundTitle("Medical Aid");
        saved.setCategory("MEDICAL");
        saved.setDonorName("Yusuf");
        saved.setAmountInr(2500);
        saved.setDate("2026-12-10");
        saved.setMethod("NEFT");

        when(donationRepo.findById("don-1")).thenReturn(Optional.of(saved));
        DonationReceiptResponse receipt = donationService.getReceipt("don-1");
        assertEquals("EM-DON-2026-1001", receipt.receiptNo());
    }
}
