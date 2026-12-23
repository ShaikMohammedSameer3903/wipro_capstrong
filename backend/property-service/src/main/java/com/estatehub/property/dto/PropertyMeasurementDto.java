package com.estatehub.property.dto;

import java.math.BigDecimal;

public record PropertyMeasurementDto(
        String displayUnit,
        BigDecimal carpetArea,
        BigDecimal builtUpArea,
        BigDecimal superBuiltUpArea,
        BigDecimal balconyArea,
        BigDecimal plotArea,
        BigDecimal plotLength,
        BigDecimal plotWidth,
        BigDecimal normalizedSqft
) {
}
