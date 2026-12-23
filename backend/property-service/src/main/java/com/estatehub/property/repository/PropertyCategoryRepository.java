package com.estatehub.property.repository;

import com.estatehub.property.model.PropertyCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PropertyCategoryRepository extends JpaRepository<PropertyCategory, Long> {
    List<PropertyCategory> findByActiveTrueOrderByDisplayOrderAsc();
    List<PropertyCategory> findAllByOrderByDisplayOrderAscIdAsc();
    Optional<PropertyCategory> findByCodeIgnoreCase(String code);
}
