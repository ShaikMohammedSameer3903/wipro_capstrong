package com.estatehub.enquiry.repository;

import com.estatehub.enquiry.model.ServiceMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceMetadataRepository extends JpaRepository<ServiceMetadata, Long> {
}
