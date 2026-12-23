package com.estatehub.visit.controller;

import com.estatehub.visit.dto.VisitDtos.AvailabilityRuleDto;
import com.estatehub.visit.dto.VisitDtos.CancelVisitRequest;
import com.estatehub.visit.dto.VisitDtos.RescheduleVisitRequest;
import com.estatehub.visit.dto.VisitDtos.ScheduleVisitRequest;
import com.estatehub.visit.dto.VisitDtos.TimeSlotResponse;
import com.estatehub.visit.dto.VisitDtos.UpdateAvailabilityRequest;
import com.estatehub.visit.dto.VisitDtos.UpdateVisitStatusRequest;
import com.estatehub.visit.dto.VisitDtos.VisitResponse;
import com.estatehub.visit.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.estatehub.visit.service.VisitDomainService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@Tag(name = "Site Visits", description = "Site visit scheduling, slot availability, rescheduling, cancellation, and agent calendar rules")
public class VisitController {

    private final VisitDomainService visitService;

    public VisitController(VisitDomainService visitService) {
        this.visitService = visitService;
    }

    @GetMapping("/api/visits/slots")
    @Operation(summary = "Check available appointment slots for an agent and property on a specific date")
    public ResponseEntity<List<TimeSlotResponse>> getAvailableSlots(
            @RequestParam Long agentId,
            @RequestParam Long propertyId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(visitService.getAvailableSlots(agentId, propertyId, date));
    }

    @PostMapping("/api/visits")
    @Operation(summary = "Schedule a new site visit")
    public ResponseEntity<VisitResponse> scheduleVisit(
            Authentication authentication,
            @Valid @RequestBody ScheduleVisitRequest request
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(visitService.scheduleVisit(principal, request));
    }

    @GetMapping("/api/visits/my")
    @Operation(summary = "List site visits scheduled by the signed-in customer")
    public ResponseEntity<List<VisitResponse>> getMyVisits(Authentication authentication) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.getCustomerVisits(principal.userId()));
    }

    @GetMapping("/api/agent/visits")
    @PreAuthorize("hasAnyRole('AGENT','ADMIN')")
    @Operation(summary = "List site visit requests assigned to the signed-in agent")
    public ResponseEntity<List<VisitResponse>> getAgentVisits(Authentication authentication) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.getAgentVisits(principal));
    }

    @PutMapping("/api/visits/{id}/status")
    @PreAuthorize("hasAnyRole('AGENT','ADMIN')")
    @Operation(summary = "Agent confirms, rejects, or completes a visit request")
    public ResponseEntity<VisitResponse> updateVisitStatus(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody UpdateVisitStatusRequest request
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.updateStatus(id, principal, request));
    }

    @PutMapping("/api/visits/{id}/reschedule")
    @Operation(summary = "Reschedule a visit to a new date and available slot")
    public ResponseEntity<VisitResponse> rescheduleVisit(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody RescheduleVisitRequest request
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.rescheduleVisit(id, principal, request));
    }

    @PutMapping("/api/visits/{id}/cancel")
    @Operation(summary = "Cancel a scheduled site visit")
    public ResponseEntity<VisitResponse> cancelVisit(
            @PathVariable Long id,
            Authentication authentication,
            @RequestBody(required = false) CancelVisitRequest request
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.cancelVisit(id, principal, request));
    }

    @GetMapping("/api/agent/availability")
    @PreAuthorize("hasAnyRole('AGENT','ADMIN')")
    @Operation(summary = "Get the signed-in agent's weekly availability hours")
    public ResponseEntity<List<AvailabilityRuleDto>> getAgentAvailability(Authentication authentication) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.getAgentAvailability(principal.userId()));
    }

    @PutMapping("/api/agent/availability")
    @PreAuthorize("hasAnyRole('AGENT','ADMIN')")
    @Operation(summary = "Update the signed-in agent's weekly availability hours")
    public ResponseEntity<List<AvailabilityRuleDto>> updateAgentAvailability(
            Authentication authentication,
            @Valid @RequestBody UpdateAvailabilityRequest request
    ) {
        AuthenticatedPrincipal principal = (AuthenticatedPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(visitService.updateAgentAvailability(principal.userId(), request));
    }

    @GetMapping("/api/admin/visits")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin view of all site visit appointments across the platform")
    public ResponseEntity<List<VisitResponse>> listAdminVisits() {
        return ResponseEntity.ok(visitService.getAllVisitsForAdmin());
    }
}
