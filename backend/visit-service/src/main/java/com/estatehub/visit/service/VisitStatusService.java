package com.estatehub.visit.service;

import com.estatehub.visit.dto.ServiceHealthResponse;
import com.estatehub.visit.repository.ServiceMetadataRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class VisitStatusService {

    private final ServiceMetadataRepository metadataRepository;

    public VisitStatusService(ServiceMetadataRepository metadataRepository) {
        this.metadataRepository = metadataRepository;
    }

    public ServiceHealthResponse getStatus() {
        long metadataCount = metadataRepository.count();
        String dbState = metadataCount >= 0 ? "CONNECTED" : "UNKNOWN";
        return new ServiceHealthResponse("visit-service", "UP", dbState, Instant.now());
    }
}
