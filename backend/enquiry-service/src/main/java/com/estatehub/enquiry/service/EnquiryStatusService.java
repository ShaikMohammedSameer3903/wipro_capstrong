package com.estatehub.enquiry.service;

import com.estatehub.enquiry.dto.ServiceHealthResponse;
import com.estatehub.enquiry.repository.ServiceMetadataRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class EnquiryStatusService {

    private final ServiceMetadataRepository metadataRepository;

    public EnquiryStatusService(ServiceMetadataRepository metadataRepository) {
        this.metadataRepository = metadataRepository;
    }

    public ServiceHealthResponse getStatus() {
        long metadataCount = metadataRepository.count();
        String dbState = metadataCount >= 0 ? "CONNECTED" : "UNKNOWN";
        return new ServiceHealthResponse("enquiry-service", "UP", dbState, Instant.now());
    }
}
