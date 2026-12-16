package org.emaniyamottukal.emannalam.volunteers;

import jakarta.persistence.*;

@Entity
@Table(name = "volunteer_tasks")
public class VolunteerTaskEntity {
    @Id
    private String id;
    @Column(nullable = false)
    private String title;
    @Column(name = "drive_name", nullable = false)
    private String driveName;
    @Column(nullable = false)
    private String city;
    @Column(name = "task_date", nullable = false)
    private String date;
    @Column(name = "hours_estimate", nullable = false)
    private int hoursEstimate;
    @Column(nullable = false)
    private String status;
    @Column(name = "assigned_to")
    private String assignedTo;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDriveName() { return driveName; }
    public void setDriveName(String driveName) { this.driveName = driveName; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public int getHoursEstimate() { return hoursEstimate; }
    public void setHoursEstimate(int hoursEstimate) { this.hoursEstimate = hoursEstimate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }
}
