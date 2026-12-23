package com.estatehub.property.service;

import com.estatehub.property.dto.*;
import com.estatehub.property.model.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Maps JPA entities to DTOs and computes normalized square-feet values without mixing display units.
 */
public final class PropertyMapper {

    private static final BigDecimal SQ_YARDS_TO_SQFT = new BigDecimal("9");
    private static final BigDecimal SQ_METRES_TO_SQFT = new BigDecimal("10.7639");
    private static final BigDecimal ACRES_TO_SQFT = new BigDecimal("43560");
    private static final BigDecimal CENTS_TO_SQFT = new BigDecimal("435.6");

    private PropertyMapper() {
    }

    public static PropertyDetailDto toDetailDto(Property p) {
        List<PropertyImageDto> images = p.getImages().stream()
                .map(img -> new PropertyImageDto(
                        img.getId(),
                        img.getImageUrl(),
                        img.getFileName(),
                        img.isCover(),
                        img.getDisplayOrder()
                ))
                .toList();

        List<String> amenities = p.getAmenities().stream()
                .map(PropertyAmenity::getAmenityName)
                .toList();

        PropertyMeasurementDto measurement = p.getMeasurement() == null ? null : new PropertyMeasurementDto(
                p.getMeasurement().getDisplayUnit(),
                p.getMeasurement().getCarpetArea(),
                p.getMeasurement().getBuiltUpArea(),
                p.getMeasurement().getSuperBuiltUpArea(),
                p.getMeasurement().getBalconyArea(),
                p.getMeasurement().getPlotArea(),
                p.getMeasurement().getPlotLength(),
                p.getMeasurement().getPlotWidth(),
                p.getMeasurement().getNormalizedSqft()
        );

        List<PropertyDocumentDto> documents = p.getDocuments().stream()
                .map(doc -> new PropertyDocumentDto(
                        doc.getId(),
                        doc.getDocumentType(),
                        doc.getDocumentName(),
                        doc.isUploaded(),
                        doc.getFileUrl(),
                        doc.getVerificationStatus(),
                        doc.getVerificationDate(),
                        doc.getVerifiedBy(),
                        doc.getRemarks()
                ))
                .toList();

        OwnershipRecordDto ownership = p.getOwnershipRecord() == null ? null : new OwnershipRecordDto(
                p.getOwnershipRecord().isOwnershipHistoryAvailable(),
                p.getOwnershipRecord().isNewlyDeveloped(),
                p.getOwnershipRecord().getPreviousTransfersCount(),
                p.getOwnershipRecord().getPreviousOwnershipPeriod(),
                p.getOwnershipRecord().getLastTransferDate(),
                p.getOwnershipRecord().getDeveloperName(),
                p.getOwnershipRecord().getLandOwnershipInfo(),
                p.getOwnershipRecord().getTitleStatus(),
                p.getOwnershipRecord().getApprovals(),
                p.getOwnershipRecord().getDocumentaryVerificationStatus(),
                p.getOwnershipRecord().getCurrentOwnershipStatus(),
                p.getOwnershipRecord().getRedactedSummary()
        );

        return new PropertyDetailDto(
                p.getId(),
                p.getPropertyCode(),
                p.getAgentId(),
                p.getAgentName(),
                p.getAgentEmail(),
                p.isAgentVerified(),
                p.getTitle(),
                p.getDescription(),
                p.getCategory(),
                p.getTransactionType(),
                p.getStatus(),
                p.getVerificationStatus(),
                p.getPrice(),
                p.isNegotiable(),
                p.getPropertyCondition(),
                p.getFurnishingStatus(),
                p.getStateName(),
                p.getDistrict(),
                p.getCity(),
                p.getLocality(),
                p.getFullAddress(),
                p.getPinCode(),
                p.getLatitude(),
                p.getLongitude(),
                p.getBedrooms(),
                p.getBathrooms(),
                p.getBalconies(),
                p.getFloorNumber(),
                p.getTotalFloors(),
                p.getParking(),
                p.getFacingDirection(),
                p.getPropertyAge(),
                p.getSocietyName(),
                p.getMaintenanceCharges(),
                p.getMonthlyRent(),
                p.getSecurityDeposit(),
                p.getLeaseDurationMonths(),
                p.getAvailableFrom(),
                p.isLiftAvailable(),
                p.getWaterSupply(),
                p.isSecurityAvailable(),
                p.getSurveyNumber(),
                p.getLandClassification(),
                p.getRoadAccess(),
                p.getRoadWidthFt(),
                p.getLandUse(),
                p.getBoundaryDetails(),
                p.getNearbyInfrastructure(),
                p.getNearbySchools(),
                p.getNearbyHospitals(),
                p.getNearbyTransport(),
                p.getNearbyShopping(),
                p.isFeatured(),
                p.getVersion(),
                p.getCreatedAt(),
                p.getUpdatedAt(),
                images,
                amenities,
                measurement,
                documents,
                ownership
        );
    }

    /**
     * Public property preview for unauthenticated visitors: redacts exact street address,
     * PIN code, map coordinates, agent email, legal documents, and ownership records.
     */
    public static PropertyDetailDto toPublicPreviewDto(Property p) {
        PropertyDetailDto full = toDetailDto(p);
        return new PropertyDetailDto(
                full.id(),
                full.propertyCode(),
                full.agentId(),
                full.agentName(),
                null,
                full.agentVerified(),
                full.title(),
                full.description(),
                full.category(),
                full.transactionType(),
                full.status(),
                full.verificationStatus(),
                full.price(),
                full.negotiable(),
                full.propertyCondition(),
                full.furnishingStatus(),
                full.stateName(),
                full.district(),
                full.city(),
                full.locality(),
                null,
                null,
                null,
                null,
                full.bedrooms(),
                full.bathrooms(),
                full.balconies(),
                full.floorNumber(),
                full.totalFloors(),
                full.parking(),
                full.facingDirection(),
                full.propertyAge(),
                full.societyName(),
                full.maintenanceCharges(),
                full.monthlyRent(),
                full.securityDeposit(),
                full.leaseDurationMonths(),
                full.availableFrom(),
                full.liftAvailable(),
                full.waterSupply(),
                full.securityAvailable(),
                null,
                full.landClassification(),
                full.roadAccess(),
                full.roadWidthFt(),
                full.landUse(),
                null,
                full.nearbyInfrastructure(),
                full.nearbySchools(),
                full.nearbyHospitals(),
                full.nearbyTransport(),
                full.nearbyShopping(),
                full.featured(),
                full.version(),
                full.createdAt(),
                full.updatedAt(),
                full.images(),
                full.amenities(),
                full.measurement(),
                List.of(),
                null
        );
    }

    public static BigDecimal computeNormalizedSqft(PropertyMeasurementDto dto) {
        if (dto == null) return null;
        BigDecimal primary = dto.superBuiltUpArea() != null ? dto.superBuiltUpArea()
                : dto.builtUpArea() != null ? dto.builtUpArea()
                : dto.carpetArea() != null ? dto.carpetArea()
                : dto.plotArea();
        if (primary == null) return null;

        String unit = dto.displayUnit() != null ? dto.displayUnit().toUpperCase() : "SQ_FT";
        BigDecimal multiplier = switch (unit) {
            case "SQ_YARDS" -> SQ_YARDS_TO_SQFT;
            case "SQ_METRES" -> SQ_METRES_TO_SQFT;
            case "ACRES" -> ACRES_TO_SQFT;
            case "CENTS" -> CENTS_TO_SQFT;
            default -> BigDecimal.ONE;
        };
        return primary.multiply(multiplier).setScale(2, RoundingMode.HALF_UP);
    }
}
