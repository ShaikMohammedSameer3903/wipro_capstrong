package com.estatehub.property.controller;

import com.estatehub.property.dto.PropertyDetailDto;
import com.estatehub.property.dto.PropertyDocumentDto;
import com.estatehub.property.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.estatehub.property.service.PropertyManagementService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/properties")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPropertyController {

    private final PropertyManagementService propertyService;

    public AdminPropertyController(PropertyManagementService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    public ResponseEntity<Page<PropertyDetailDto>> getAllProperties(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(propertyService.adminListAll(status, page, size));
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getPropertyAnalytics() {
        return ResponseEntity.ok(propertyService.adminAnalytics());
    }

    @GetMapping("/pending")
    public ResponseEntity<Page<PropertyDetailDto>> getPendingProperties(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(propertyService.adminListPending(page, size));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<PropertyDetailDto> approveProperty(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthenticatedPrincipal admin
    ) {
        return ResponseEntity.ok(propertyService.adminApproveProperty(id, admin));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<PropertyDetailDto> rejectProperty(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal AuthenticatedPrincipal admin
    ) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(propertyService.adminRejectProperty(id, reason, admin));
    }

    @PutMapping("/{propertyId}/documents/{documentId}/verify")
    public ResponseEntity<PropertyDocumentDto> verifyDocument(
            @PathVariable Long propertyId,
            @PathVariable Long documentId,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal AuthenticatedPrincipal admin
    ) {
        String status = body.getOrDefault("verificationStatus", "VERIFIED");
        String remarks = body.get("remarks");
        return ResponseEntity.ok(propertyService.adminVerifyDocument(propertyId, documentId, status, remarks, admin));
    }
}
