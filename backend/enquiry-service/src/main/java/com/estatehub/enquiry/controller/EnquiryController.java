package com.estatehub.enquiry.controller;

import com.estatehub.enquiry.dto.EnquiryDtos.*;
import com.estatehub.enquiry.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.estatehub.enquiry.service.EnquiryDomainService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class EnquiryController {

    private final EnquiryDomainService enquiryService;

    public EnquiryController(EnquiryDomainService enquiryService) {
        this.enquiryService = enquiryService;
    }

    @PostMapping("/api/enquiries")
    public ResponseEntity<EnquiryDto> submitEnquiry(
            @Valid @RequestBody CreateEnquiryRequest request,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enquiryService.submitEnquiry(request, principal));
    }

    @GetMapping("/api/enquiries/my")
    public ResponseEntity<List<EnquiryDto>> getMyEnquiries(
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(enquiryService.getMyEnquiries(principal.userId()));
    }

    @GetMapping("/api/agent/enquiries")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<List<EnquiryDto>> getAgentEnquiries(
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(enquiryService.getAgentEnquiries(principal));
    }

    @PutMapping("/api/enquiries/{id}/status")
    public ResponseEntity<EnquiryDto> updateEnquiryStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateEnquiryStatusRequest request,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(enquiryService.updateStatus(id, request, principal));
    }

    @PostMapping("/api/enquiries/{id}/responses")
    public ResponseEntity<EnquiryDto> addResponse(
            @PathVariable Long id,
            @Valid @RequestBody CreateReplyRequest request,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(enquiryService.addReply(id, request, principal));
    }

    @GetMapping("/api/admin/enquiries")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<EnquiryDto>> getAllEnquiriesAdmin() {
        return ResponseEntity.ok(enquiryService.getAllEnquiriesAdmin());
    }
}
