package org.emaniyamottukal.emannalam.donations;

import jakarta.persistence.*;

@Entity
@Table(name = "funds")
public class FundEntity {
    @Id
    private String id;
    @Column(nullable = false)
    private String category;
    @Column(name = "title_en", nullable = false)
    private String titleEn;
    @Column(name = "title_ta", nullable = false)
    private String titleTa;
    @Column(name = "target_inr", nullable = false)
    private long targetInr;
    @Column(name = "raised_inr", nullable = false)
    private long raisedInr;
    @Column(name = "disbursed_inr", nullable = false)
    private long disbursedInr;
    @Column(name = "beneficiaries_count", nullable = false)
    private int beneficiariesCount;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitleEn() { return titleEn; }
    public void setTitleEn(String titleEn) { this.titleEn = titleEn; }
    public String getTitleTa() { return titleTa; }
    public void setTitleTa(String titleTa) { this.titleTa = titleTa; }
    public long getTargetInr() { return targetInr; }
    public void setTargetInr(long targetInr) { this.targetInr = targetInr; }
    public long getRaisedInr() { return raisedInr; }
    public void setRaisedInr(long raisedInr) { this.raisedInr = raisedInr; }
    public long getDisbursedInr() { return disbursedInr; }
    public void setDisbursedInr(long disbursedInr) { this.disbursedInr = disbursedInr; }
    public int getBeneficiariesCount() { return beneficiariesCount; }
    public void setBeneficiariesCount(int beneficiariesCount) { this.beneficiariesCount = beneficiariesCount; }
}
