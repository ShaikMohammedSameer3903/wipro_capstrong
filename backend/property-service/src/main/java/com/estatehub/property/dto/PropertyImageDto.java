package com.estatehub.property.dto;

public record PropertyImageDto(
        Long id,
        String imageUrl,
        String fileName,
        boolean cover,
        int displayOrder
) {
}
