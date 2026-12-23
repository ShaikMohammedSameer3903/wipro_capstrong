package com.estatehub.user.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record UserDtos() {

    public record CustomerProfileDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String preferredCity,
            String preferredLocality,
            String profileImageUrl,
            String accountStatus
    ) {}

    public record UpdateCustomerProfileRequest(
            String fullName,
            String phone,
            String preferredCity,
            String preferredLocality,
            String profileImageUrl
    ) {}

    public record AgentProfileDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String agencyName,
            String reraRegistrationNumber,
            int experienceYears,
            String city,
            String primaryLocality,
            String bio,
            String profileImageUrl,
            String verificationStatus,
            String verificationDocumentUrl,
            String accountStatus
    ) {}

    public record UpdateAgentProfileRequest(
            String fullName,
            String phone,
            String agencyName,
            String reraRegistrationNumber,
            Integer experienceYears,
            String city,
            String primaryLocality,
            String bio,
            String profileImageUrl,
            String verificationDocumentUrl
    ) {}

    public record FavouriteRequest(
            Long propertyId,
            String propertyCode,
            String propertyTitle,
            String category,
            String transactionType,
            BigDecimal price,
            String city,
            String locality,
            String coverImageUrl
    ) {}

    public record FavouriteDto(
            Long id,
            Long propertyId,
            String propertyCode,
            String propertyTitle,
            String category,
            String transactionType,
            BigDecimal price,
            String city,
            String locality,
            String coverImageUrl,
            Instant createdAt
    ) {}

    public record ComparisonRequest(
            Long propertyId,
            String propertyCode,
            String propertyTitle,
            String category,
            String transactionType,
            BigDecimal price,
            String city,
            String locality,
            Integer bedrooms,
            Integer bathrooms,
            String areaDisplay,
            String verificationStatus,
            String coverImageUrl
    ) {}

    public record ComparisonDto(
            Long id,
            Long propertyId,
            String propertyCode,
            String propertyTitle,
            String category,
            String transactionType,
            BigDecimal price,
            String city,
            String locality,
            Integer bedrooms,
            Integer bathrooms,
            String areaDisplay,
            String verificationStatus,
            String coverImageUrl,
            Instant createdAt
    ) {}
}
