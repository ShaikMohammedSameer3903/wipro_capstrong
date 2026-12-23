package com.estatehub.property.repository;

import com.estatehub.property.model.ServiceMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceMetadataRepository extends JpaRepository<ServiceMetadata, Long> {
}
