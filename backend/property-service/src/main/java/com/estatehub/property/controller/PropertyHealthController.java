package com.estatehub.property.controller;

import com.estatehub.property.dto.ServiceHealthResponse;
import com.estatehub.property.service.PropertyStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PropertyHealthController {

    private final PropertyStatusService statusService;

    public PropertyHealthController(PropertyStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/api/properties/health")
    public ResponseEntity<ServiceHealthResponse> health() {
        return ResponseEntity.ok(statusService.getStatus());
    }
}
