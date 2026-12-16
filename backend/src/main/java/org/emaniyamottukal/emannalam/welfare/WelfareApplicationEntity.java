package org.emaniyamottukal.emannalam.welfare;

import jakarta.persistence.*;

@Entity
@Table(name = "welfare_applications")
public class WelfareApplicationEntity {
    @Id
    private String id;
    @Column(name = "case_code", nullable = false, unique = true)
    private String caseCode;
    @Column(name = "applicant_name", nullable = false)
    private String applicantName;
    @Column(nullable = false)
    private String category;
    @Column(nullable = false)
    private String title;
    @Column(nullable = false)
    private String description;
    @Column(name = "requested_inr", nullable = false)
    private long requestedInr;
    @Column(name = "approved_inr")
    private Long approvedInr;
    @Column(nullable = false)
    private String city;
    @Column(name = "submitted_date", nullable = false)
    private String submittedDate;
    @Column(nullable = false)
    private String status;
    @Column(name = "reviewer_note")
    private String reviewerNote;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCaseCode() { return caseCode; }
    public void setCaseCode(String caseCode) { this.caseCode = caseCode; }
    public String getApplicantName() { return applicantName; }
    public void setApplicantName(String applicantName) { this.applicantName = applicantName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public long getRequestedInr() { return requestedInr; }
    public void setRequestedInr(long requestedInr) { this.requestedInr = requestedInr; }
    public Long getApprovedInr() { return approvedInr; }
    public void setApprovedInr(Long approvedInr) { this.approvedInr = approvedInr; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getSubmittedDate() { return submittedDate; }
    public void setSubmittedDate(String submittedDate) { this.submittedDate = submittedDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getReviewerNote() { return reviewerNote; }
    public void setReviewerNote(String reviewerNote) { this.reviewerNote = reviewerNote; }
}
