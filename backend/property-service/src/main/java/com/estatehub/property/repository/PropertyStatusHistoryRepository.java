package com.estatehub.property.repository;

import com.estatehub.property.model.PropertyStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyStatusHistoryRepository extends JpaRepository<PropertyStatusHistory, Long> {
    List<PropertyStatusHistory> findByPropertyIdOrderByChangedAtDesc(Long propertyId);
}
