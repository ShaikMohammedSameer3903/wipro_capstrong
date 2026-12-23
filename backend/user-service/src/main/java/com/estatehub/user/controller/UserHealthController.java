package com.estatehub.user.controller;

import com.estatehub.user.dto.ServiceHealthResponse;
import com.estatehub.user.service.UserStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserHealthController {

    private final UserStatusService statusService;

    public UserHealthController(UserStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/api/users/health")
    public ResponseEntity<ServiceHealthResponse> health() {
        return ResponseEntity.ok(statusService.getStatus());
    }
}
