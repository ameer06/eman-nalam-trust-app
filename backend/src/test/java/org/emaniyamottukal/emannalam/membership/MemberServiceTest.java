package org.emaniyamottukal.emannalam.membership;

import org.emaniyamottukal.emannalam.common.exception.DuplicateResourceException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.membership.MemberDtos.CreateMemberRequest;
import org.emaniyamottukal.emannalam.membership.MemberDtos.DigitalCardResponse;
import org.emaniyamottukal.emannalam.membership.MemberDtos.MemberResponse;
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
class MemberServiceTest {

    @Mock
    private MemberRepository memberRepo;

    private MemberService memberService;

    @BeforeEach
    void setUp() {
        memberService = new MemberService(memberRepo);
    }

    @Test
    void createMemberGeneratesCodeAndRejectsDuplicateEmail() {
        when(memberRepo.existsByEmailIgnoreCase("kader@example.org")).thenReturn(false);
        when(memberRepo.count()).thenReturn(4L);
        when(memberRepo.save(any(MemberEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        MemberResponse created = memberService.createMember(new CreateMemberRequest(
            "Abdul Kader", null, "MEMBER", "REGULAR", "Madurai", null, "+91 98400 99887", "kader@example.org", "B+"
        ));

        assertEquals("EM-MEM-534", created.membershipCode());
        assertEquals("VERIFIED", created.status());

        when(memberRepo.existsByEmailIgnoreCase("kader@example.org")).thenReturn(true);
        assertThrows(DuplicateResourceException.class, () -> memberService.createMember(new CreateMemberRequest(
            "Abdul Kader", null, "MEMBER", "REGULAR", "Madurai", null, "+91 98400 99887", "kader@example.org", "B+"
        )));
    }

    @Test
    void verifyAndDigitalCardGenerateQrPayload() {
        MemberEntity m = new MemberEntity();
        m.setId("mem-515");
        m.setMembershipCode("EM-MEM-515");
        m.setFullName("Umar Farooq");
        m.setRole("MEMBER");
        m.setTier("REGULAR");
        m.setStatus("PENDING");
        m.setCity("Thanjavur");
        m.setValidUntil("2027-12-31");

        when(memberRepo.findById("mem-515")).thenReturn(Optional.of(m));
        when(memberRepo.save(any(MemberEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        MemberResponse verified = memberService.verifyMember("mem-515");
        assertEquals("VERIFIED", verified.status());

        DigitalCardResponse card = memberService.getDigitalCard("mem-515");
        assertTrue(card.qrPayload().contains("EM-MEM-515"));
        assertTrue(card.qrPayload().contains("VERIFIED"));
    }

    @Test
    void listMembersFiltersByStatusAndSearchQuery() {
        MemberEntity m1 = new MemberEntity();
        m1.setId("1");
        m1.setMembershipCode("EM-MEM-101");
        m1.setFullName("Mohamed Yusuf");
        m1.setStatus("VERIFIED");
        m1.setCity("Tiruchirappalli");

        MemberEntity m2 = new MemberEntity();
        m2.setId("2");
        m2.setMembershipCode("EM-MEM-102");
        m2.setFullName("Umar Farooq");
        m2.setStatus("PENDING");
        m2.setCity("Thanjavur");

        when(memberRepo.findAll()).thenReturn(List.of(m1, m2));

        assertEquals(1, memberService.listMembers("PENDING", "thanjavur").size());
        assertThrows(ResourceNotFoundException.class, () -> memberService.getMember("unknown"));
    }
}
