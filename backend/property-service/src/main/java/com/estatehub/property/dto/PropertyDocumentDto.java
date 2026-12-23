package com.estatehub.property.dto;

import java.time.Instant;

public record PropertyDocumentDto(
        Long id,
        String documentType,
        String documentName,
        boolean uploaded,
        String fileUrl,
        String verificationStatus,
        Instant verificationDate,
        String verifiedBy,
        String remarks
) {
}
