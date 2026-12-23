package com.estatehub.visit.repository;

import com.estatehub.visit.model.ServiceMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceMetadataRepository extends JpaRepository<ServiceMetadata, Long> {
}
