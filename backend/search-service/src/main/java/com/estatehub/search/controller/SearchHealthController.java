package com.estatehub.search.controller;

import com.estatehub.search.dto.ServiceHealthResponse;
import com.estatehub.search.service.SearchStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SearchHealthController {

    private final SearchStatusService statusService;

    public SearchHealthController(SearchStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/api/search/health")
    public ResponseEntity<ServiceHealthResponse> health() {
        return ResponseEntity.ok(statusService.getStatus());
    }
}
