package com.estatehub.enquiry.service;

import com.estatehub.enquiry.dto.EnquiryDtos.*;
import com.estatehub.enquiry.model.Enquiry;
import com.estatehub.enquiry.model.EnquiryResponse;
import com.estatehub.enquiry.repository.EnquiryRepository;
import com.estatehub.enquiry.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;

@Service
public class EnquiryDomainService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "NEW", "CONTACTED", "IN_PROGRESS", "CLOSED", "CANCELLED"
    );

    private final EnquiryRepository enquiryRepository;
    private final NotificationEventPublisher notificationPublisher;

    public EnquiryDomainService(
            EnquiryRepository enquiryRepository,
            NotificationEventPublisher notificationPublisher
    ) {
        this.enquiryRepository = enquiryRepository;
        this.notificationPublisher = notificationPublisher;
    }

    @Transactional
    public EnquiryDto submitEnquiry(CreateEnquiryRequest req, AuthenticatedPrincipal principal) {
        if (req.idempotencyKey() != null && !req.idempotencyKey().isBlank()) {
            var existing = enquiryRepository.findByIdempotencyKey(req.idempotencyKey().trim());
            if (existing.isPresent()) {
                return toDto(existing.get());
            }
        }

        Enquiry enquiry = new Enquiry();
        enquiry.setPropertyId(req.propertyId());
        enquiry.setPropertyCode(req.propertyCode().trim());
        enquiry.setPropertyTitle(req.propertyTitle().trim());
        enquiry.setCustomerId(principal.userId());
        enquiry.setCustomerName(req.customerName().trim());
        enquiry.setCustomerEmail(req.customerEmail().trim());
        enquiry.setCustomerPhone(req.customerPhone().trim());
        enquiry.setAgentId(req.agentId());
        enquiry.setAgentName(req.agentName().trim());
        enquiry.setAgentEmail(req.agentEmail() != null && !req.agentEmail().isBlank() ? req.agentEmail().trim() : null);
        enquiry.setMessage(req.message().trim());
        enquiry.setStatus("NEW");
        if (req.idempotencyKey() != null && !req.idempotencyKey().isBlank()) {
            enquiry.setIdempotencyKey(req.idempotencyKey().trim());
        }

        Enquiry saved = enquiryRepository.save(enquiry);
        notificationPublisher.publishEnquiryNotification(
                saved.getAgentId(),
                saved.getAgentEmail(),
                "AGENT",
                "ENQUIRY_CREATED",
                "New Property Enquiry: " + saved.getPropertyCode(),
                saved.getCustomerName() + " enquired about " + saved.getPropertyTitle() + ".",
                saved.getId(),
                "/agent/enquiries",
                "enq-created-" + saved.getId()
        );
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<EnquiryDto> getMyEnquiries(Long customerId) {
        return enquiryRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnquiryDto> getAgentEnquiries(AuthenticatedPrincipal principal) {
        return enquiryRepository.findForAgent(principal.userId(), principal.email()).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnquiryDto> getAllEnquiriesAdmin() {
        return enquiryRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public EnquiryDto updateStatus(Long id, UpdateEnquiryStatusRequest req, AuthenticatedPrincipal principal) {
        Enquiry enquiry = enquiryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Enquiry not found with ID: " + id));

        String nextStatus = req.status().trim().toUpperCase();
        if (!VALID_STATUSES.contains(nextStatus)) {
            throw new IllegalArgumentException("Invalid enquiry status: " + req.status());
        }

        boolean isAssignedAgent = isAssignedAgent(enquiry, principal);
        boolean isCustomerCancelling = enquiry.getCustomerId().equals(principal.userId()) && "CANCELLED".equals(nextStatus);
        boolean isAdmin = principal.hasRole("ADMIN");

        if (!isAssignedAgent && !isCustomerCancelling && !isAdmin) {
            throw new AccessDeniedException("You are not authorized to update this enquiry.");
        }

        enquiry.setStatus(nextStatus);
        if (req.responseText() != null && !req.responseText().isBlank()) {
            addResponseEntity(enquiry, req.responseText().trim(), principal);
        }

        Enquiry saved = enquiryRepository.save(enquiry);
        boolean notifyAgent = saved.getCustomerId().equals(principal.userId());
        notificationPublisher.publishEnquiryNotification(
                notifyAgent ? saved.getAgentId() : saved.getCustomerId(),
                notifyAgent ? saved.getAgentEmail() : saved.getCustomerEmail(),
                notifyAgent ? "AGENT" : "CUSTOMER",
                "ENQUIRY_STATUS",
                "Enquiry Status Updated: " + saved.getPropertyCode(),
                "Enquiry status changed to " + saved.getStatus() + " for " + saved.getPropertyTitle() + ".",
                saved.getId(),
                notifyAgent ? "/agent/enquiries" : "/customer/enquiries",
                "enq-status-" + saved.getId() + "-" + saved.getStatus() + "-" + saved.getResponses().size()
        );
        return toDto(saved);
    }

    @Transactional
    public EnquiryDto addReply(Long id, CreateReplyRequest req, AuthenticatedPrincipal principal) {
        Enquiry enquiry = enquiryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Enquiry not found with ID: " + id));

        boolean allowed = isAssignedAgent(enquiry, principal)
                || enquiry.getCustomerId().equals(principal.userId())
                || principal.hasRole("ADMIN");
        if (!allowed) {
            throw new AccessDeniedException("You are not authorized to reply to this enquiry.");
        }

        addResponseEntity(enquiry, req.responseText().trim(), principal);
        if (isAssignedAgent(enquiry, principal) && "NEW".equals(enquiry.getStatus())) {
            enquiry.setStatus("CONTACTED");
        }
        Enquiry saved = enquiryRepository.save(enquiry);
        boolean notifyCustomer = isAssignedAgent(saved, principal);
        notificationPublisher.publishEnquiryNotification(
                notifyCustomer ? saved.getCustomerId() : saved.getAgentId(),
                notifyCustomer ? saved.getCustomerEmail() : saved.getAgentEmail(),
                notifyCustomer ? "CUSTOMER" : "AGENT",
                "ENQUIRY_REPLY",
                "New Enquiry Reply: " + saved.getPropertyCode(),
                (notifyCustomer ? saved.getAgentName() : saved.getCustomerName())
                        + " replied on " + saved.getPropertyTitle() + ".",
                saved.getId(),
                notifyCustomer ? "/customer/enquiries" : "/agent/enquiries",
                "enq-reply-" + saved.getId() + "-" + saved.getResponses().size()
        );
        return toDto(saved);
    }

    private boolean isAssignedAgent(Enquiry enquiry, AuthenticatedPrincipal principal) {
        if (enquiry.getAgentId().equals(principal.userId())) {
            return true;
        }
        return enquiry.getAgentEmail() != null
                && principal.email() != null
                && enquiry.getAgentEmail().equalsIgnoreCase(principal.email());
    }

    private void addResponseEntity(Enquiry enquiry, String text, AuthenticatedPrincipal principal) {
        EnquiryResponse resp = new EnquiryResponse();
        resp.setEnquiry(enquiry);
        resp.setResponderId(principal.userId());
        resp.setResponderName(principal.username() != null ? principal.username() : principal.email());
        resp.setResponderRole(principal.primaryRole());
        resp.setResponseText(text);
        enquiry.getResponses().add(resp);
    }

    private EnquiryDto toDto(Enquiry e) {
        List<EnquiryResponseDto> responses = e.getResponses().stream()
                .map(r -> new EnquiryResponseDto(
                        r.getId(), r.getResponderId(), r.getResponderName(),
                        r.getResponderRole(), r.getResponseText(), r.getCreatedAt()
                ))
                .toList();
        return new EnquiryDto(
                e.getId(), e.getPropertyId(), e.getPropertyCode(), e.getPropertyTitle(),
                e.getCustomerId(), e.getCustomerName(), e.getCustomerEmail(), e.getCustomerPhone(),
                e.getAgentId(), e.getAgentName(), e.getMessage(), e.getStatus(),
                e.getCreatedAt(), e.getUpdatedAt(), responses
        );
    }
}
