package com.estatehub.property.service;

import com.estatehub.property.dto.ServiceHealthResponse;
import com.estatehub.property.repository.ServiceMetadataRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class PropertyStatusService {

    private final ServiceMetadataRepository metadataRepository;

    public PropertyStatusService(ServiceMetadataRepository metadataRepository) {
        this.metadataRepository = metadataRepository;
    }

    public ServiceHealthResponse getStatus() {
        long metadataCount = metadataRepository.count();
        String dbState = metadataCount >= 0 ? "CONNECTED" : "UNKNOWN";
        return new ServiceHealthResponse("property-service", "UP", dbState, Instant.now());
    }
}
