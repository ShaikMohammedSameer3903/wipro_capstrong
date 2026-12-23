package com.estatehub.property.repository;

import com.estatehub.property.model.PropertyDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyDocumentRepository extends JpaRepository<PropertyDocument, Long> {
    List<PropertyDocument> findByPropertyIdOrderByIdAsc(Long propertyId);
}
