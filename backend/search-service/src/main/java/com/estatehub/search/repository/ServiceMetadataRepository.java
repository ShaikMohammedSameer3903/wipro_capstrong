package com.estatehub.search.repository;

import com.estatehub.search.model.ServiceMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceMetadataRepository extends JpaRepository<ServiceMetadata, Long> {
}
