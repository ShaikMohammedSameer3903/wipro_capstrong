package com.estatehub.enquiry.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "enquiry_responses")
public class EnquiryResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enquiry_id", nullable = false)
    private Enquiry enquiry;

    @Column(name = "responder_id", nullable = false)
    private Long responderId;

    @Column(name = "responder_name", nullable = false, length = 120)
    private String responderName;

    @Column(name = "responder_role", nullable = false, length = 32)
    private String responderRole;

    @Column(name = "response_text", nullable = false, columnDefinition = "TEXT")
    private String responseText;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Enquiry getEnquiry() { return enquiry; }
    public void setEnquiry(Enquiry enquiry) { this.enquiry = enquiry; }
    public Long getResponderId() { return responderId; }
    public void setResponderId(Long responderId) { this.responderId = responderId; }
    public String getResponderName() { return responderName; }
    public void setResponderName(String responderName) { this.responderName = responderName; }
    public String getResponderRole() { return responderRole; }
    public void setResponderRole(String responderRole) { this.responderRole = responderRole; }
    public String getResponseText() { return responseText; }
    public void setResponseText(String responseText) { this.responseText = responseText; }
    public Instant getCreatedAt() { return createdAt; }
}
