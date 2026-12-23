package com.estatehub.property.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;

import java.math.BigDecimal;

/**
 * Customer financial, family, lifestyle, and verification preferences for HomeFit 360 scoring.
 */
public record HomeFitRequestDto(
        String transactionType,
        @DecimalMin(value = "0.0", message = "Max budget cannot be negative")
        BigDecimal maxBudget,
        @DecimalMin(value = "0.0", message = "Monthly income cannot be negative")
        BigDecimal monthlyIncome,
        String category,
        String preferredCity,
        String preferredLocality,
        @Min(value = 0, message = "Minimum bedrooms cannot be negative")
        Integer minBedrooms,
        @DecimalMin(value = "0.0", message = "Minimum area cannot be negative")
        BigDecimal minAreaSqft,
        boolean familyNeedSchools,
        boolean familyNeedHospitals,
        boolean commuteNeedTransport,
        boolean needShopping,
        boolean needSecurityAndLift,
        boolean preferNegotiable,
        boolean strictVerifiedOnly
) {
}
