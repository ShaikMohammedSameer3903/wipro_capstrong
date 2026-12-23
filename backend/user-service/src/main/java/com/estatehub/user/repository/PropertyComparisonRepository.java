package com.estatehub.user.repository;

import com.estatehub.user.model.PropertyComparison;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PropertyComparisonRepository extends JpaRepository<PropertyComparison, Long> {
    List<PropertyComparison> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<PropertyComparison> findByUserIdAndPropertyId(Long userId, Long propertyId);
    long countByUserId(Long userId);
    void deleteByUserIdAndPropertyId(Long userId, Long propertyId);
}
