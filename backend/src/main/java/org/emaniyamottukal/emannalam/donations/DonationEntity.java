package org.emaniyamottukal.emannalam.donations;

import jakarta.persistence.*;

@Entity
@Table(name = "donations")
public class DonationEntity {
    @Id
    private String id;
    @Column(name = "receipt_no", nullable = false, unique = true)
    private String receiptNo;
    @Column(name = "fund_id", nullable = false)
    private String fundId;
    @Column(name = "fund_title", nullable = false)
    private String fundTitle;
    @Column(nullable = false)
    private String category;
    @Column(name = "donor_name", nullable = false)
    private String donorName;
    @Column(name = "amount_inr", nullable = false)
    private long amountInr;
    @Column(name = "donated_date", nullable = false)
    private String date;
    @Column(nullable = false)
    private String method;
    @Column(nullable = false)
    private boolean anonymous;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getReceiptNo() { return receiptNo; }
    public void setReceiptNo(String receiptNo) { this.receiptNo = receiptNo; }
    public String getFundId() { return fundId; }
    public void setFundId(String fundId) { this.fundId = fundId; }
    public String getFundTitle() { return fundTitle; }
    public void setFundTitle(String fundTitle) { this.fundTitle = fundTitle; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }
    public long getAmountInr() { return amountInr; }
    public void setAmountInr(long amountInr) { this.amountInr = amountInr; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }
    public boolean isAnonymous() { return anonymous; }
    public void setAnonymous(boolean anonymous) { this.anonymous = anonymous; }
}
