package org.emaniyamottukal.emannalam.membership;

import jakarta.persistence.*;

@Entity
@Table(name = "members")
public class MemberEntity {
    @Id
    private String id;

    @Column(name = "membership_code", nullable = false, unique = true)
    private String membershipCode;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "full_name_ta")
    private String fullNameTa;

    @Column(nullable = false)
    private String role;

    @Column(nullable = false)
    private String tier;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private String city;

    @Column(name = "city_ta")
    private String cityTa;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String email;

    @Column(length = 300)
    private String address;

    @Column(name = "emergency_contact_name", length = 160)
    private String emergencyContactName;

    @Column(name = "emergency_contact_phone", length = 32)
    private String emergencyContactPhone;

    @Column(name = "joined_date", nullable = false)
    private String joinedDate;

    @Column(name = "valid_until", nullable = false)
    private String validUntil;

    @Column(name = "blood_group")
    private String bloodGroup;

    @Column(name = "subscription_standing", nullable = false)
    private String subscriptionStanding;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMembershipCode() { return membershipCode; }
    public void setMembershipCode(String membershipCode) { this.membershipCode = membershipCode; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getFullNameTa() { return fullNameTa; }
    public void setFullNameTa(String fullNameTa) { this.fullNameTa = fullNameTa; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getTier() { return tier; }
    public void setTier(String tier) { this.tier = tier; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getCityTa() { return cityTa; }
    public void setCityTa(String cityTa) { this.cityTa = cityTa; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getEmergencyContactName() { return emergencyContactName; }
    public void setEmergencyContactName(String emergencyContactName) { this.emergencyContactName = emergencyContactName; }
    public String getEmergencyContactPhone() { return emergencyContactPhone; }
    public void setEmergencyContactPhone(String emergencyContactPhone) { this.emergencyContactPhone = emergencyContactPhone; }
    public String getJoinedDate() { return joinedDate; }
    public void setJoinedDate(String joinedDate) { this.joinedDate = joinedDate; }
    public String getValidUntil() { return validUntil; }
    public void setValidUntil(String validUntil) { this.validUntil = validUntil; }
    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public String getSubscriptionStanding() { return subscriptionStanding; }
    public void setSubscriptionStanding(String subscriptionStanding) { this.subscriptionStanding = subscriptionStanding; }
}
