package org.emaniyamottukal.emannalam.subscriptions;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.membership.MemberEntity;
import org.emaniyamottukal.emannalam.membership.MemberRepository;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.CreateSubscriptionRequest;
import org.emaniyamottukal.emannalam.subscriptions.SubscriptionDtos.SubscriptionResponse;
import org.emaniyamottukal.emannalam.users.UserAccount;
import org.emaniyamottukal.emannalam.users.UserAccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class SubscriptionService {
    private final SubscriptionRepository subRepo;
    private final MemberRepository memberRepo;
    private final UserAccountRepository userRepo;

    @Autowired
    public SubscriptionService(
        SubscriptionRepository subRepo,
        MemberRepository memberRepo,
        UserAccountRepository userRepo
    ) {
        this.subRepo = subRepo;
        this.memberRepo = memberRepo;
        this.userRepo = userRepo;
    }

    public SubscriptionService(SubscriptionRepository subRepo) {
        this(subRepo, null, null);
    }

    @Transactional(readOnly = true)
    public List<SubscriptionResponse> listSubscriptions(String status) {
        if (status != null && !status.isBlank()) {
            return subRepo.findByStatusIgnoreCase(status.trim()).stream()
                .map(SubscriptionResponse::fromEntity)
                .toList();
        }
        return subRepo.findAll().stream()
            .map(SubscriptionResponse::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<SubscriptionResponse> listSubscriptionsForUser(
        String status,
        String callerEmail,
        boolean isAdmin
    ) {
        List<SubscriptionResponse> all = listSubscriptions(status);
        if (isAdmin) {
            return all;
        }
        CallerIdentity identity = resolveCallerIdentity(callerEmail);
        return all.stream()
            .filter(sub -> identity.matches(sub.memberCode(), sub.memberName()))
            .toList();
    }

    @Transactional
    public SubscriptionResponse createInvoice(CreateSubscriptionRequest req) {
        SubscriptionEntity sub = new SubscriptionEntity();
        sub.setId("sub-" + UUID.randomUUID().toString().substring(0, 8));
        sub.setMemberCode(req.memberCode().trim().toUpperCase());
        sub.setMemberName(req.memberName().trim());
        sub.setPeriod(req.period().trim());
        sub.setPlan(req.plan().trim());
        sub.setAmountInr(req.amountInr());
        sub.setDueDate(req.dueDate().trim());
        sub.setStatus("DUE");
        return SubscriptionResponse.fromEntity(subRepo.save(sub));
    }

    @Transactional
    public SubscriptionResponse markPaid(String id, String paymentMethod) {
        return markPaidForUser(id, paymentMethod, null, true);
    }

    @Transactional
    public SubscriptionResponse markPaidForUser(
        String id,
        String paymentMethod,
        String callerEmail,
        boolean isAdmin
    ) {
        SubscriptionEntity sub = subRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Subscription not found: " + id));
        if (!isAdmin) {
            CallerIdentity identity = resolveCallerIdentity(callerEmail);
            if (!identity.matches(sub.getMemberCode(), sub.getMemberName())) {
                throw new AccessDeniedException("Cannot settle another member's subscription invoice");
            }
        }
        if ("PAID".equalsIgnoreCase(sub.getStatus())) {
            throw new BusinessValidationException("Subscription invoice is already paid: " + id);
        }
        String resolvedMethod = (paymentMethod != null && !paymentMethod.isBlank())
            ? paymentMethod.trim().toUpperCase()
            : "UPI";
        sub.setStatus("PAID");
        sub.setPaidDate(LocalDate.now().toString());
        sub.setPaymentMethod(resolvedMethod);
        sub.setReceiptNo("EM-RCP-" + LocalDate.now().getYear() + "-" + Math.abs(id.hashCode() % 9000 + 1000));
        return SubscriptionResponse.fromEntity(subRepo.save(sub));
    }

    private CallerIdentity resolveCallerIdentity(String callerEmail) {
        if (callerEmail == null) {
            return new CallerIdentity(null, null);
        }
        String memberCode = null;
        String memberName = null;
        if (memberRepo != null) {
            var member = memberRepo.findAll().stream()
                .filter(m -> callerEmail.equalsIgnoreCase(m.getEmail()))
                .findFirst()
                .orElse(null);
            if (member != null) {
                memberCode = member.getMembershipCode();
                memberName = member.getFullName();
            }
        }
        if (memberName == null && userRepo != null) {
            memberName = userRepo.findByEmailIgnoreCase(callerEmail)
                .map(UserAccount::getFullName)
                .orElse(null);
        }
        return new CallerIdentity(memberCode, memberName);
    }

    private record CallerIdentity(String memberCode, String memberName) {
        boolean matches(String targetCode, String targetName) {
            boolean codeOk = memberCode != null && memberCode.equalsIgnoreCase(targetCode);
            boolean nameOk = memberName != null && memberName.equalsIgnoreCase(targetName);
            return codeOk || nameOk;
        }
    }
}
