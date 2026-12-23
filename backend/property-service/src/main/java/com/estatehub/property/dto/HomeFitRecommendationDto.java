package com.estatehub.property.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Ranked HomeFit 360 evaluation for a single property with explainable score pillars and verification alerts.
 */
public record HomeFitRecommendationDto(
        PropertyDetailDto property,
        int suitabilityScore,
        String fitTier,
        ScoreBreakdown breakdown,
        List<String> whyRecommended,
        List<String> verificationHighlights,
        BigDecimal pricePerSqft,
        BigDecimal localityAvgPricePerSqft,
        BigDecimal estimatedMonthlyOutflow,
        String disclaimer
) {
    public record ScoreBreakdown(
            int financialScore,
            int spaceAndFamilyScore,
            int locationAndLifestyleScore,
            int verificationAndTrustScore
    ) {
    }
}
