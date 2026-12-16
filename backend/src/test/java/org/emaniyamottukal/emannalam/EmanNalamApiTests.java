package org.emaniyamottukal.emannalam;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EmanNalamApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(
            java.util.Map.of("email", email, "password", password)
        );
        String response = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn()
            .getResponse()
            .getContentAsString();
        JsonNode node = objectMapper.readTree(response);
        return node.get("token").asText();
    }

    @Test
    void unauthenticatedRequestsAreRejectedAndOpenApiIsAccessible() throws Exception {
        mockMvc.perform(get("/api/v1/members"))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.info.title").value("EMAN NALAM (ஈமான் நலம்) REST API"));
    }

    @Test
    void adminCanAccessGovernanceReportsVerifyMemberAndApproveWelfare() throws Exception {
        String adminToken = loginAndGetToken("admin@emaniyamottukal.org", "TestOnlyPassword!2026");

        mockMvc.perform(get("/api/v1/dashboard/summary")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalMembers").value(4));

        mockMvc.perform(get("/api/v1/reports/overview")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalMembers").value(4));

        mockMvc.perform(get("/api/v1/users")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].email").isNotEmpty());

        mockMvc.perform(patch("/api/v1/members/mem-515/verify")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("VERIFIED"));

        mockMvc.perform(get("/api/v1/members/mem-515/card")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.membershipCode").value("EM-MEM-515"))
            .andExpect(jsonPath("$.qrPayload").isNotEmpty());

        mockMvc.perform(patch("/api/v1/welfare/wel-104/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\",\"reviewerNote\":\"Approved in test\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test
    void memberCannotCallAdminEndpointsAndValidationErrorsReturn400() throws Exception {
        String memberToken = loginAndGetToken("yusuf.m@example.org", "TestOnlyPassword!2026");

        mockMvc.perform(patch("/api/v1/members/mem-515/verify")
                .header("Authorization", "Bearer " + memberToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/reports/financial")
                .header("Authorization", "Bearer " + memberToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"bad-email\",\"password\":\"\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.email").isNotEmpty());
    }

    @Test
    void authenticatedDonorCanContributeAndSeesMaskedBeneficiaryInfo() throws Exception {
        String donorToken = loginAndGetToken("fathima.b@example.org", "TestOnlyPassword!2026");

        mockMvc.perform(post("/api/v1/donations")
                .header("Authorization", "Bearer " + donorToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"fundId\":\"fund-zakat\",\"donorName\":\"Dr. Fathima Beevi\",\"amountInr\":10000,\"method\":\"UPI\",\"anonymous\":false}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.receiptNo").isNotEmpty());

        mockMvc.perform(get("/api/v1/welfare")
                .header("Authorization", "Bearer " + donorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].applicantName").value("Protected Beneficiary"));
    }

    @Test
    void registerCreatesUserAndPreventsDuplicateRegistration() throws Exception {
        String payload = "{\"fullName\":\"Bilal Ahmed\",\"email\":\"bilal.test@example.org\",\"password\":\"SecurePass!2026\",\"role\":\"VOLUNTEER\"}";

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.role").value("VOLUNTEER"))
            .andExpect(jsonPath("$.token").isNotEmpty());

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict());
    }

    @Test
    void beneficiaryPrivacyAndCrossMemberSubscriptionProtectionsHold() throws Exception {
        String benToken = loginAndGetToken("syed.ibrahim@example.org", "TestOnlyPassword!2026");

        mockMvc.perform(get("/api/v1/welfare")
                .header("Authorization", "Bearer " + benToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].applicantName").value("Syed Ibrahim"))
            .andExpect(jsonPath("$[1].applicantName").value("Protected Beneficiary"));

        String memberToken = loginAndGetToken("yusuf.m@example.org", "TestOnlyPassword!2026");
        mockMvc.perform(get("/api/v1/members")
                .header("Authorization", "Bearer " + memberToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].email").value("protected@member"));

        mockMvc.perform(post("/api/v1/subscriptions/sub-2026-09-ov/pay")
                .header("Authorization", "Bearer " + memberToken))
            .andExpect(status().isForbidden());
    }

    @Test
    void unknownRouteReturns404AndEventDeletionRequiresAdmin() throws Exception {
        String adminToken = loginAndGetToken("admin@emaniyamottukal.org", "TestOnlyPassword!2026");
        String donorToken = loginAndGetToken("fathima.b@example.org", "TestOnlyPassword!2026");

        mockMvc.perform(get("/api/v1/nonexistent-endpoint")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNotFound());

        String createResp = mockMvc.perform(post("/api/v1/events")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"type\":\"MEETING\",\"title\":\"Audit Event\",\"summary\":\"Temp audit event\",\"date\":\"30 Dec 2026\",\"location\":\"Chennai\",\"spotsTotal\":20}"))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

        String createdId = objectMapper.readTree(createResp).get("id").asText();

        mockMvc.perform(delete("/api/v1/events/" + createdId)
                .header("Authorization", "Bearer " + donorToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/v1/events/" + createdId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());
    }
}
