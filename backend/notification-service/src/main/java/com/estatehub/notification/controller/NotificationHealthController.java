package com.estatehub.notification.controller;

import com.estatehub.notification.dto.ServiceHealthResponse;
import com.estatehub.notification.service.NotificationStatusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NotificationHealthController {

    private final NotificationStatusService statusService;

    public NotificationHealthController(NotificationStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/api/notifications/health")
    public ResponseEntity<ServiceHealthResponse> health() {
        return ResponseEntity.ok(statusService.getStatus());
    }
}
