package com.estatehub.property.dto;

import java.time.LocalDate;

public record OwnershipRecordDto(
        boolean ownershipHistoryAvailable,
        boolean newlyDeveloped,
        Integer previousTransfersCount,
        String previousOwnershipPeriod,
        LocalDate lastTransferDate,
        String developerName,
        String landOwnershipInfo,
        String titleStatus,
        String approvals,
        String documentaryVerificationStatus,
        String currentOwnershipStatus,
        String redactedSummary
) {
}
