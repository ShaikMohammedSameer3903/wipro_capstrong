package com.estatehub.property.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record PropertyRequestDto(
        @NotBlank(message = "Property title is required") String title,
        @NotBlank(message = "Property description is required") String description,
        @NotBlank(message = "Property category is required") String category,
        @NotBlank(message = "Transaction type is required") String transactionType,
        @NotNull(message = "Price is required") @DecimalMin(value = "1.0", message = "Price must be positive") BigDecimal price,
        boolean negotiable,
        String propertyCondition,
        String furnishingStatus,
        @NotBlank(message = "State is required") String stateName,
        @NotBlank(message = "District is required") String district,
        @NotBlank(message = "City is required") String city,
        @NotBlank(message = "Locality is required") String locality,
        @NotBlank(message = "Complete address is required") String fullAddress,
        @NotBlank(message = "PIN code is required") String pinCode,
        BigDecimal latitude,
        BigDecimal longitude,
        Integer bedrooms,
        Integer bathrooms,
        Integer balconies,
        Integer floorNumber,
        Integer totalFloors,
        String parking,
        String facingDirection,
        String propertyAge,
        String societyName,
        BigDecimal maintenanceCharges,
        BigDecimal monthlyRent,
        BigDecimal securityDeposit,
        Integer leaseDurationMonths,
        LocalDate availableFrom,
        boolean liftAvailable,
        String waterSupply,
        boolean securityAvailable,
        String surveyNumber,
        String landClassification,
        String roadAccess,
        BigDecimal roadWidthFt,
        String landUse,
        String boundaryDetails,
        String nearbyInfrastructure,
        String nearbySchools,
        String nearbyHospitals,
        String nearbyTransport,
        String nearbyShopping,
        List<String> amenities,
        PropertyMeasurementDto measurement,
        OwnershipRecordDto ownershipRecord,
        List<PropertyDocumentDto> documents
) {
}
