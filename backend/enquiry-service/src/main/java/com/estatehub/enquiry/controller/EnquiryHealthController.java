package com.estatehub.enquiry.controller;

import com.estatehub.enquiry.dto.ServiceHealthResponse;
import com.estatehub.enquiry.service.EnquiryStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EnquiryHealthController {

    private final EnquiryStatusService statusService;

    public EnquiryHealthController(EnquiryStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/api/enquiries/health")
    public ResponseEntity<ServiceHealthResponse> health() {
        return ResponseEntity.ok(statusService.getStatus());
    }
}
