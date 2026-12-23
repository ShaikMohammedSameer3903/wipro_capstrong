package com.estatehub.notification.service;

import com.estatehub.notification.dto.ServiceHealthResponse;
import com.estatehub.notification.repository.ServiceMetadataRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class NotificationStatusService {

    private final ServiceMetadataRepository metadataRepository;

    public NotificationStatusService(ServiceMetadataRepository metadataRepository) {
        this.metadataRepository = metadataRepository;
    }

    public ServiceHealthResponse getStatus() {
        long metadataCount = metadataRepository.count();
        String dbState = metadataCount >= 0 ? "CONNECTED" : "UNKNOWN";
        return new ServiceHealthResponse("notification-service", "UP", dbState, Instant.now());
    }
}
