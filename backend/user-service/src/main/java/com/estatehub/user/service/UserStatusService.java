package com.estatehub.user.service;

import com.estatehub.user.dto.ServiceHealthResponse;
import com.estatehub.user.repository.ServiceMetadataRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class UserStatusService {

    private final ServiceMetadataRepository metadataRepository;

    public UserStatusService(ServiceMetadataRepository metadataRepository) {
        this.metadataRepository = metadataRepository;
    }

    public ServiceHealthResponse getStatus() {
        long metadataCount = metadataRepository.count();
        String dbState = metadataCount >= 0 ? "CONNECTED" : "UNKNOWN";
        return new ServiceHealthResponse("user-service", "UP", dbState, Instant.now());
    }
}
