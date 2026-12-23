package com.estatehub.property.model;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "ownership_records")
public class OwnershipRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false, unique = true)
    private Property property;

    @Column(name = "ownership_history_available", nullable = false)
    private boolean ownershipHistoryAvailable = false;

    @Column(name = "is_newly_developed", nullable = false)
    private boolean newlyDeveloped = false;

    @Column(name = "previous_transfers_count")
    private Integer previousTransfersCount;

    @Column(name = "previous_ownership_period", length = 120)
    private String previousOwnershipPeriod;

    @Column(name = "last_transfer_date")
    private LocalDate lastTransferDate;

    @Column(name = "developer_name", length = 160)
    private String developerName;

    @Column(name = "land_ownership_info", length = 255)
    private String landOwnershipInfo;

    @Column(name = "title_status", length = 120)
    private String titleStatus;

    @Column(length = 255)
    private String approvals;

    @Column(name = "documentary_verification_status", nullable = false, length = 40)
    private String documentaryVerificationStatus = "UNVERIFIED";

    @Column(name = "current_ownership_status", nullable = false, length = 40)
    private String currentOwnershipStatus = "UNVERIFIED";

    @Column(name = "redacted_summary", length = 500)
    private String redactedSummary;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }
    public boolean isOwnershipHistoryAvailable() { return ownershipHistoryAvailable; }
    public void setOwnershipHistoryAvailable(boolean ownershipHistoryAvailable) { this.ownershipHistoryAvailable = ownershipHistoryAvailable; }
    public boolean isNewlyDeveloped() { return newlyDeveloped; }
    public void setNewlyDeveloped(boolean newlyDeveloped) { this.newlyDeveloped = newlyDeveloped; }
    public Integer getPreviousTransfersCount() { return previousTransfersCount; }
    public void setPreviousTransfersCount(Integer previousTransfersCount) { this.previousTransfersCount = previousTransfersCount; }
    public String getPreviousOwnershipPeriod() { return previousOwnershipPeriod; }
    public void setPreviousOwnershipPeriod(String previousOwnershipPeriod) { this.previousOwnershipPeriod = previousOwnershipPeriod; }
    public LocalDate getLastTransferDate() { return lastTransferDate; }
    public void setLastTransferDate(LocalDate lastTransferDate) { this.lastTransferDate = lastTransferDate; }
    public String getDeveloperName() { return developerName; }
    public void setDeveloperName(String developerName) { this.developerName = developerName; }
    public String getLandOwnershipInfo() { return landOwnershipInfo; }
    public void setLandOwnershipInfo(String landOwnershipInfo) { this.landOwnershipInfo = landOwnershipInfo; }
    public String getTitleStatus() { return titleStatus; }
    public void setTitleStatus(String titleStatus) { this.titleStatus = titleStatus; }
    public String getApprovals() { return approvals; }
    public void setApprovals(String approvals) { this.approvals = approvals; }
    public String getDocumentaryVerificationStatus() { return documentaryVerificationStatus; }
    public void setDocumentaryVerificationStatus(String documentaryVerificationStatus) { this.documentaryVerificationStatus = documentaryVerificationStatus; }
    public String getCurrentOwnershipStatus() { return currentOwnershipStatus; }
    public void setCurrentOwnershipStatus(String currentOwnershipStatus) { this.currentOwnershipStatus = currentOwnershipStatus; }
    public String getRedactedSummary() { return redactedSummary; }
    public void setRedactedSummary(String redactedSummary) { this.redactedSummary = redactedSummary; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
