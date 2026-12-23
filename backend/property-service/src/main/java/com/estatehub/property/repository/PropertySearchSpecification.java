package com.estatehub.property.repository;

import com.estatehub.property.model.Property;
import com.estatehub.property.model.PropertyMeasurement;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Dynamic JPA Specification for filtering active, non-archived properties.
 */
public final class PropertySearchSpecification {

    private PropertySearchSpecification() {
    }

    public static Specification<Property> withFilters(
            String city,
            String locality,
            String transactionType,
            String category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer bedrooms,
            Integer bathrooms,
            BigDecimal minAreaSqft,
            BigDecimal maxAreaSqft,
            String furnishing,
            String propertyAge,
            Boolean verifiedOnly
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Only show ACTIVE, non-archived listings (never SOLD, RENTED, DRAFT, etc.)
            predicates.add(cb.equal(root.get("status"), "ACTIVE"));
            predicates.add(cb.isFalse(root.get("archived")));

            if (city != null && !city.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("city")), "%" + city.trim().toLowerCase() + "%"));
            }
            if (locality != null && !locality.isBlank()) {
                String pattern = "%" + locality.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("locality")), pattern),
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("fullAddress")), pattern)
                ));
            }
            if (transactionType != null && !transactionType.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("transactionType")), transactionType.trim().toUpperCase()));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("category")), category.trim().toUpperCase()));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (bedrooms != null) {
                if (bedrooms >= 4) {
                    predicates.add(cb.greaterThanOrEqualTo(root.get("bedrooms"), 4));
                } else {
                    predicates.add(cb.equal(root.get("bedrooms"), bedrooms));
                }
            }
            if (bathrooms != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("bathrooms"), bathrooms));
            }
            if (furnishing != null && !furnishing.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("furnishingStatus")), furnishing.trim().toLowerCase()));
            }
            if (propertyAge != null && !propertyAge.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("propertyAge")), "%" + propertyAge.trim().toLowerCase() + "%"));
            }
            if (Boolean.TRUE.equals(verifiedOnly)) {
                predicates.add(cb.equal(root.get("verificationStatus"), "VERIFIED"));
            }
            if (minAreaSqft != null || maxAreaSqft != null) {
                Join<Property, PropertyMeasurement> measurementJoin = root.join("measurement", JoinType.LEFT);
                if (minAreaSqft != null) {
                    predicates.add(cb.greaterThanOrEqualTo(measurementJoin.get("normalizedSqft"), minAreaSqft));
                }
                if (maxAreaSqft != null) {
                    predicates.add(cb.lessThanOrEqualTo(measurementJoin.get("normalizedSqft"), maxAreaSqft));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
