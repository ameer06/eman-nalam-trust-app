package org.emaniyamottukal.emannalam.events;

import jakarta.persistence.*;

@Entity
@Table(name = "trust_events")
public class TrustEventEntity {
    @Id
    private String id;
    @Column(name = "event_type", nullable = false)
    private String type;
    @Column(nullable = false)
    private String title;
    @Column(nullable = false)
    private String summary;
    @Column(name = "event_date", nullable = false)
    private String date;
    @Column(nullable = false)
    private String location;
    @Column(name = "spots_total", nullable = false)
    private int spotsTotal;
    @Column(name = "spots_filled", nullable = false)
    private int spotsFilled;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public int getSpotsTotal() { return spotsTotal; }
    public void setSpotsTotal(int spotsTotal) { this.spotsTotal = spotsTotal; }
    public int getSpotsFilled() { return spotsFilled; }
    public void setSpotsFilled(int spotsFilled) { this.spotsFilled = spotsFilled; }
}
