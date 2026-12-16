package org.emaniyamottukal.emannalam.subscriptions;

import jakarta.persistence.*;

@Entity
@Table(name = "subscriptions")
public class SubscriptionEntity {
    @Id
    private String id;

    @Column(name = "member_code", nullable = false)
    private String memberCode;

    @Column(name = "member_name", nullable = false)
    private String memberName;

    @Column(name = "period_en", nullable = false)
    private String period;

    @Column(name = "plan_en", nullable = false)
    private String plan;

    @Column(name = "amount_inr", nullable = false)
    private long amountInr;

    @Column(name = "due_date", nullable = false)
    private String dueDate;

    @Column(name = "paid_date")
    private String paidDate;

    @Column(name = "receipt_no")
    private String receiptNo;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(nullable = false)
    private String status;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMemberCode() { return memberCode; }
    public void setMemberCode(String memberCode) { this.memberCode = memberCode; }
    public String getMemberName() { return memberName; }
    public void setMemberName(String memberName) { this.memberName = memberName; }
    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }
    public String getPlan() { return plan; }
    public void setPlan(String plan) { this.plan = plan; }
    public long getAmountInr() { return amountInr; }
    public void setAmountInr(long amountInr) { this.amountInr = amountInr; }
    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    public String getPaidDate() { return paidDate; }
    public void setPaidDate(String paidDate) { this.paidDate = paidDate; }
    public String getReceiptNo() { return receiptNo; }
    public void setReceiptNo(String receiptNo) { this.receiptNo = receiptNo; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
