package com.estatehub.notification.repository;

import com.estatehub.notification.model.ServiceMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceMetadataRepository extends JpaRepository<ServiceMetadata, Long> {
}
