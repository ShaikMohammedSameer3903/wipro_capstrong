package com.estatehub.search.service;

import com.estatehub.search.dto.ServiceHealthResponse;
import com.estatehub.search.repository.ServiceMetadataRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class SearchStatusService {

    private final ServiceMetadataRepository metadataRepository;

    public SearchStatusService(ServiceMetadataRepository metadataRepository) {
        this.metadataRepository = metadataRepository;
    }

    public ServiceHealthResponse getStatus() {
        long metadataCount = metadataRepository.count();
        String dbState = metadataCount >= 0 ? "CONNECTED" : "UNKNOWN";
        return new ServiceHealthResponse("search-service", "UP", dbState, Instant.now());
    }
}
