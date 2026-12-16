package org.emaniyamottukal.emannalam.welfare;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.CreateWelfareRequest;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.UpdateWelfareStatusRequest;
import org.emaniyamottukal.emannalam.welfare.WelfareDtos.WelfareResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WelfareServiceTest {

    @Mock
    private WelfareApplicationRepository welfareRepo;

    private WelfareService welfareService;

    @BeforeEach
    void setUp() {
        welfareService = new WelfareService(welfareRepo);
    }

    @Test
    void submitAndApproveWelfareValidatesCategoriesAndTransitions() {
        when(welfareRepo.count()).thenReturn(3L);
        when(welfareRepo.save(any(WelfareApplicationEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        WelfareResponse submitted = welfareService.submitApplication(new CreateWelfareRequest(
            "Ruqayyah Banu", "education", "Tuition Support", "College fees", 15000, "Madurai"
        ));

        assertEquals("PENDING", submitted.status());
        assertEquals("EDUCATION", submitted.category());

        assertThrows(BusinessValidationException.class, () -> welfareService.submitApplication(
            new CreateWelfareRequest("A", "INVALID_CAT", "Title", "Desc", 1000, "Chennai")
        ));
    }

    @Test
    void listApplicationsMasksSensitiveDetailsForUnauthorizedRoles() {
        WelfareApplicationEntity app = new WelfareApplicationEntity();
        app.setId("wel-1");
        app.setCaseCode("EM-WLF-2026-101");
        app.setApplicantName("Syed Ibrahim");
        app.setCategory("MEDICAL");
        app.setTitle("Dialysis Aid");
        app.setDescription("Private hospital notes");
        app.setRequestedInr(18000);
        app.setCity("Coimbatore");
        app.setSubmittedDate("2026-12-09");
        app.setStatus("DISBURSED");
        app.setReviewerNote("Verified by coordinator");

        when(welfareRepo.findAll()).thenReturn(List.of(app));
        when(welfareRepo.findById("wel-1")).thenReturn(Optional.of(app));

        List<WelfareResponse> masked = welfareService.listApplications(null, false);
        assertEquals("Protected Beneficiary", masked.get(0).applicantName());
        assertNull(masked.get(0).reviewerNote());

        assertThrows(
            BusinessValidationException.class,
            () -> welfareService.updateStatus("wel-1", new UpdateWelfareStatusRequest("PENDING", null, null))
        );
    }
}
