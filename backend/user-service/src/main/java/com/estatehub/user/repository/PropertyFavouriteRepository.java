package com.estatehub.user.repository;

import com.estatehub.user.model.PropertyFavourite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PropertyFavouriteRepository extends JpaRepository<PropertyFavourite, Long> {
    List<PropertyFavourite> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<PropertyFavourite> findByUserIdAndPropertyId(Long userId, Long propertyId);
    void deleteByUserIdAndPropertyId(Long userId, Long propertyId);
}
