package org.emaniyamottukal.emannalam.subscriptions;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.CreateSubscriptionRequest;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.SubscriptionResponse;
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
class SubscriptionServiceTest {

    @Mock
    private SubscriptionRepository subRepo;

    private SubscriptionService subscriptionService;

    @BeforeEach
    void setUp() {
        subscriptionService = new SubscriptionService(subRepo);
    }

    @Test
    void markPaidUpdatesStatusAndRejectsDoublePayment() {
        SubscriptionEntity sub = new SubscriptionEntity();
        sub.setId("sub-12");
        sub.setMemberCode("EM-MEM-104");
        sub.setMemberName("Mohamed Yusuf");
        sub.setPeriod("December 2026");
        sub.setPlan("Monthly Member");
        sub.setAmountInr(500);
        sub.setDueDate("2026-12-25");
        sub.setStatus("DUE");

        when(subRepo.findById("sub-12")).thenReturn(Optional.of(sub));
        when(subRepo.save(any(SubscriptionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        SubscriptionResponse paid = subscriptionService.markPaid("sub-12", "neft");

        assertEquals("PAID", paid.status());
        assertEquals("NEFT", paid.paymentMethod());
        assertNotNull(paid.receiptNo());

        assertThrows(BusinessValidationException.class, () -> subscriptionService.markPaid("sub-12", "UPI"));
    }

    @Test
    void createInvoiceSetsDueStatus() {
        when(subRepo.save(any(SubscriptionEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        SubscriptionResponse created = subscriptionService.createInvoice(new CreateSubscriptionRequest(
            "em-mem-210", "Salman Ali", "January 2027", "Monthly Member", 500, "2027-01-25"
        ));

        assertEquals("DUE", created.status());
        assertEquals("EM-MEM-210", created.memberCode());
    }
}
