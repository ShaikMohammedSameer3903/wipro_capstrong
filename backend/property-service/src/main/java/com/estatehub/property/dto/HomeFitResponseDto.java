package com.estatehub.property.dto;

import java.util.List;
import java.util.Map;

/**
 * Ranked HomeFit 360 portfolio recommendation response along with algorithm weight transparency.
 */
public record HomeFitResponseDto(
        int totalEvaluated,
        Map<String, Integer> algorithmWeights,
        List<HomeFitRecommendationDto> recommendations
) {
}
