package com.estatehub.visit.controller;

import com.estatehub.visit.dto.ServiceHealthResponse;
import com.estatehub.visit.service.VisitStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class VisitHealthController {

    private final VisitStatusService statusService;

    public VisitHealthController(VisitStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/api/visits/health")
    public ResponseEntity<ServiceHealthResponse> health() {
        return ResponseEntity.ok(statusService.getStatus());
    }
}
