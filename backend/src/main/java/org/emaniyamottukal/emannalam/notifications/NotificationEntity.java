package org.emaniyamottukal.emannalam.notifications;

import jakarta.persistence.*;

@Entity
@Table(name = "notifications")
public class NotificationEntity {
    @Id
    private String id;
    @Column(nullable = false)
    private String category;
    @Column(name = "title_en", nullable = false)
    private String titleEn;
    @Column(name = "title_ta", nullable = false)
    private String titleTa;
    @Column(name = "body_en", nullable = false)
    private String bodyEn;
    @Column(name = "body_ta", nullable = false)
    private String bodyTa;
    @Column(name = "created_label", nullable = false)
    private String createdLabel;
    @Column(name = "is_read", nullable = false)
    private boolean read;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitleEn() { return titleEn; }
    public void setTitleEn(String titleEn) { this.titleEn = titleEn; }
    public String getTitleTa() { return titleTa; }
    public void setTitleTa(String titleTa) { this.titleTa = titleTa; }
    public String getBodyEn() { return bodyEn; }
    public void setBodyEn(String bodyEn) { this.bodyEn = bodyEn; }
    public String getBodyTa() { return bodyTa; }
    public void setBodyTa(String bodyTa) { this.bodyTa = bodyTa; }
    public String getCreatedLabel() { return createdLabel; }
    public void setCreatedLabel(String createdLabel) { this.createdLabel = createdLabel; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
}
