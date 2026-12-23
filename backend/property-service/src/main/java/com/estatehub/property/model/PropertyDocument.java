package com.estatehub.property.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "property_documents")
public class PropertyDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Column(name = "document_type", nullable = false, length = 60)
    private String documentType;

    @Column(name = "document_name", nullable = false, length = 160)
    private String documentName;

    @Column(nullable = false)
    private boolean uploaded = false;

    @Column(name = "file_url", length = 600)
    private String fileUrl;

    @Column(name = "verification_status", nullable = false, length = 32)
    private String verificationStatus = "NOT_UPLOADED";

    @Column(name = "verification_date")
    private Instant verificationDate;

    @Column(name = "verified_by", length = 120)
    private String verifiedBy;

    @Column(length = 300)
    private String remarks;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }
    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }
    public String getDocumentName() { return documentName; }
    public void setDocumentName(String documentName) { this.documentName = documentName; }
    public boolean isUploaded() { return uploaded; }
    public void setUploaded(boolean uploaded) { this.uploaded = uploaded; }
    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public Instant getVerificationDate() { return verificationDate; }
    public void setVerificationDate(Instant verificationDate) { this.verificationDate = verificationDate; }
    public String getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
