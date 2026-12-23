package com.estatehub.property.service;

import com.estatehub.property.dto.*;
import com.estatehub.property.model.*;
import com.estatehub.property.repository.PropertyDocumentRepository;
import com.estatehub.property.repository.PropertyImageRepository;
import com.estatehub.property.repository.PropertyRepository;
import com.estatehub.property.repository.PropertySearchSpecification;
import com.estatehub.property.repository.PropertyStatusHistoryRepository;
import com.estatehub.property.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.UUID;

@Service
public class PropertyManagementService {

    private static final Set<String> VALID_CATEGORIES = Set.of(
            "APARTMENT", "INDEPENDENT_HOUSE", "VILLA",
            "RESIDENTIAL_PLOT", "COMMERCIAL_PROPERTY", "AGRICULTURAL_LAND"
    );
    private static final Set<String> VALID_TRANSACTIONS = Set.of("BUY", "RENT", "LEASE");
    private static final Set<String> AGENT_ALLOWED_STATUSES = Set.of(
            "DRAFT", "PENDING_APPROVAL", "RESERVED", "SOLD", "RENTED", "ARCHIVED"
    );

    private final PropertyRepository propertyRepository;
    private final PropertyImageRepository imageRepository;
    private final PropertyDocumentRepository documentRepository;
    private final PropertyStatusHistoryRepository statusHistoryRepository;
    private final ImageStorageService imageStorageService;

    public PropertyManagementService(
            PropertyRepository propertyRepository,
            PropertyImageRepository imageRepository,
            PropertyDocumentRepository documentRepository,
            PropertyStatusHistoryRepository statusHistoryRepository,
            ImageStorageService imageStorageService
    ) {
        this.propertyRepository = propertyRepository;
        this.imageRepository = imageRepository;
        this.documentRepository = documentRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.imageStorageService = imageStorageService;
    }

    @Transactional(readOnly = true)
    public Page<PropertyDetailDto> listPublicActiveProperties(int page, int size) {
        PageRequest pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(50, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
        return propertyRepository.findByStatusAndArchivedFalse("ACTIVE", pageable)
                .map(PropertyMapper::toDetailDto);
    }

    @Transactional(readOnly = true)
    public Page<PropertyDetailDto> searchPublicActiveProperties(
            String city,
            String locality,
            String transactionType,
            String category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer bedrooms,
            Integer bathrooms,
            BigDecimal minAreaSqft,
            BigDecimal maxAreaSqft,
            String furnishing,
            String propertyAge,
            Boolean verifiedOnly,
            String sortBy,
            int page,
            int size
    ) {
        Sort sort = switch (sortBy != null ? sortBy : "newest") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "area_desc" -> Sort.by(Sort.Direction.DESC, "measurement.normalizedSqft");
            case "updated" -> Sort.by(Sort.Direction.DESC, "updatedAt");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
        PageRequest pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(50, Math.max(1, size)),
                sort
        );
        Specification<Property> spec = PropertySearchSpecification.withFilters(
                city, locality, transactionType, category,
                minPrice, maxPrice, bedrooms, bathrooms,
                minAreaSqft, maxAreaSqft, furnishing, propertyAge, verifiedOnly
        );
        return propertyRepository.findAll(spec, pageable).map(PropertyMapper::toDetailDto);
    }

    @Transactional(readOnly = true)
    public PropertyDetailDto getPropertyById(Long id, AuthenticatedPrincipal principal) {
        Property property = findPropertyOrThrow(id);
        boolean isActivePublic = "ACTIVE".equals(property.getStatus()) && !property.isArchived();
        if (!isActivePublic) {
            boolean isOwnerOrAdmin = principal != null && (
                    isAssignedAgent(property, principal) || principal.hasRole("ADMIN")
            );
            if (!isOwnerOrAdmin) {
                throw new NoSuchElementException("Property not found.");
            }
        }
        return principal == null
                ? PropertyMapper.toPublicPreviewDto(property)
                : PropertyMapper.toDetailDto(property);
    }

    @Transactional(readOnly = true)
    public List<PropertyDetailDto> getAgentProperties(AuthenticatedPrincipal principal) {
        return propertyRepository.findForAgent(principal.userId(), principal.email())
                .stream()
                .map(PropertyMapper::toDetailDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyDocumentDto> getPropertyDocuments(Long propertyId) {
        Property property = findPropertyOrThrow(propertyId);
        return property.getDocuments().stream()
                .map(doc -> new PropertyDocumentDto(
                        doc.getId(), doc.getDocumentType(), doc.getDocumentName(),
                        doc.isUploaded(), doc.getFileUrl(), doc.getVerificationStatus(),
                        doc.getVerificationDate(), doc.getVerifiedBy(), doc.getRemarks()
                ))
                .toList();
    }

    @Transactional
    public PropertyDetailDto createProperty(PropertyRequestDto request, AuthenticatedPrincipal principal) {
        validateCategoryAndTransaction(request);

        Property property = new Property();
        property.setPropertyCode("EH-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        property.setAgentId(principal.userId());
        property.setAgentName(principal.username() != null ? principal.username() : principal.email());
        property.setAgentEmail(principal.email() != null ? principal.email() : "agent@estatehub.example.com");
        property.setAgentVerified(false);
        property.setStatus("PENDING_APPROVAL");
        property.setVerificationStatus("PENDING_VERIFICATION");

        applyRequestFields(property, request);
        Property saved = propertyRepository.save(property);

        recordStatusChange(saved.getId(), null, saved.getStatus(), principal, "Initial property submission");
        return PropertyMapper.toDetailDto(saved);
    }

    @Transactional
    public PropertyDetailDto updateProperty(Long id, PropertyRequestDto request, AuthenticatedPrincipal principal) {
        validateCategoryAndTransaction(request);
        Property property = findPropertyOrThrow(id);
        enforceOwnerOrAdmin(property, principal);

        applyRequestFields(property, request);
        Property saved = propertyRepository.save(property);
        return PropertyMapper.toDetailDto(saved);
    }

    @Transactional
    public void archiveProperty(Long id, AuthenticatedPrincipal principal) {
        Property property = findPropertyOrThrow(id);
        enforceOwnerOrAdmin(property, principal);

        String previousStatus = property.getStatus();
        property.setArchived(true);
        property.setStatus("ARCHIVED");
        propertyRepository.save(property);
        recordStatusChange(property.getId(), previousStatus, "ARCHIVED", principal, "Archived by owner/admin");
    }

    @Transactional
    public PropertyDetailDto updateStatus(Long id, String newStatus, String reason, AuthenticatedPrincipal principal) {
        Property property = findPropertyOrThrow(id);
        enforceOwnerOrAdmin(property, principal);

        String normalized = newStatus != null ? newStatus.toUpperCase() : "";
        if (!principal.hasRole("ADMIN") && !AGENT_ALLOWED_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Agents cannot directly set status to " + normalized);
        }

        String previous = property.getStatus();
        property.setStatus(normalized);
        if ("ARCHIVED".equals(normalized)) {
            property.setArchived(true);
        }
        Property saved = propertyRepository.save(property);
        recordStatusChange(saved.getId(), previous, normalized, principal, reason);
        return PropertyMapper.toDetailDto(saved);
    }

    @Transactional
    public List<PropertyImageDto> uploadImages(
            Long propertyId,
            MultipartFile[] files,
            Integer coverIndex,
            AuthenticatedPrincipal principal
    ) {
        Property property = findPropertyOrThrow(propertyId);
        enforceOwnerOrAdmin(property, principal);
        if (files == null || files.length == 0) {
            throw new IllegalArgumentException("At least one image file is required.");
        }

        int existingCount = property.getImages().size();
        for (int i = 0; i < files.length; i++) {
            ImageStorageService.StoredImage stored = imageStorageService.storePropertyImage(propertyId, files[i]);
            PropertyImage image = new PropertyImage();
            image.setProperty(property);
            image.setImageUrl(stored.publicUrl());
            image.setFileName(stored.fileName());
            image.setContentType(stored.contentType());
            image.setFileSizeBytes(stored.sizeBytes());
            boolean makeCover = (coverIndex != null && coverIndex == i) || (existingCount == 0 && i == 0);
            if (makeCover) {
                property.getImages().forEach(img -> img.setCover(false));
            }
            image.setCover(makeCover);
            image.setDisplayOrder(existingCount + i);
            property.getImages().add(image);
        }

        Property saved = propertyRepository.save(property);
        return saved.getImages().stream()
                .map(img -> new PropertyImageDto(img.getId(), img.getImageUrl(), img.getFileName(), img.isCover(), img.getDisplayOrder()))
                .toList();
    }

    @Transactional
    public void deleteImage(Long propertyId, Long imageId, AuthenticatedPrincipal principal) {
        Property property = findPropertyOrThrow(propertyId);
        enforceOwnerOrAdmin(property, principal);
        PropertyImage image = imageRepository.findById(imageId)
                .filter(img -> img.getProperty().getId().equals(propertyId))
                .orElseThrow(() -> new NoSuchElementException("Image not found."));
        property.getImages().remove(image);
        imageRepository.delete(image);
    }

    @Transactional(readOnly = true)
    public Page<PropertyDetailDto> adminListPending(int page, int size) {
        return propertyRepository.findByStatusAndArchivedFalse("PENDING_APPROVAL", PageRequest.of(page, size))
                .map(PropertyMapper::toDetailDto);
    }

    @Transactional(readOnly = true)
    public Page<PropertyDetailDto> adminListAll(String status, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt"));
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return propertyRepository.findByStatusAndArchivedFalse(status.trim().toUpperCase(), pageRequest)
                    .map(PropertyMapper::toDetailDto);
        }
        return propertyRepository.findByArchivedFalse(pageRequest).map(PropertyMapper::toDetailDto);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> adminAnalytics() {
        List<Property> all = propertyRepository.findByArchivedFalse();
        Map<String, Long> byStatus = new LinkedHashMap<>();
        Map<String, Long> byCategory = new LinkedHashMap<>();
        Map<String, Long> byTransaction = new LinkedHashMap<>();
        Map<String, Long> byLocality = new LinkedHashMap<>();

        for (Property p : all) {
            byStatus.merge(p.getStatus(), 1L, Long::sum);
            byCategory.merge(p.getCategory(), 1L, Long::sum);
            byTransaction.merge(p.getTransactionType(), 1L, Long::sum);
            String loc = p.getLocality() != null && !p.getLocality().isBlank() ? p.getLocality() : p.getCity();
            byLocality.merge(loc, 1L, Long::sum);
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalProperties", (long) all.size());
        summary.put("activeCount", byStatus.getOrDefault("ACTIVE", 0L));
        summary.put("pendingApprovalCount", byStatus.getOrDefault("PENDING_APPROVAL", 0L));
        summary.put("rejectedCount", byStatus.getOrDefault("REJECTED", 0L));
        summary.put("soldOrRentedCount", byStatus.getOrDefault("SOLD", 0L) + byStatus.getOrDefault("RENTED", 0L));
        summary.put("byStatus", byStatus);
        summary.put("byCategory", byCategory);
        summary.put("byTransaction", byTransaction);
        summary.put("byLocality", byLocality);
        return summary;
    }

    @Transactional
    public PropertyDetailDto adminApproveProperty(Long id, AuthenticatedPrincipal admin) {
        Property property = findPropertyOrThrow(id);
        String prev = property.getStatus();
        property.setStatus("ACTIVE");
        property.setVerificationStatus("VERIFIED");
        Property saved = propertyRepository.save(property);
        recordStatusChange(saved.getId(), prev, "ACTIVE", admin, "Approved by admin");
        return PropertyMapper.toDetailDto(saved);
    }

    @Transactional
    public PropertyDetailDto adminRejectProperty(Long id, String reason, AuthenticatedPrincipal admin) {
        Property property = findPropertyOrThrow(id);
        String prev = property.getStatus();
        property.setStatus("REJECTED");
        property.setVerificationStatus("REJECTED");
        Property saved = propertyRepository.save(property);
        recordStatusChange(saved.getId(), prev, "REJECTED", admin, reason != null ? reason : "Rejected by admin");
        return PropertyMapper.toDetailDto(saved);
    }

    @Transactional
    public PropertyDocumentDto adminVerifyDocument(
            Long propertyId,
            Long documentId,
            String verificationStatus,
            String remarks,
            AuthenticatedPrincipal admin
    ) {
        PropertyDocument doc = documentRepository.findById(documentId)
                .filter(d -> d.getProperty().getId().equals(propertyId))
                .orElseThrow(() -> new NoSuchElementException("Document not found."));
        doc.setVerificationStatus(verificationStatus);
        doc.setVerificationDate(Instant.now());
        doc.setVerifiedBy(admin.username() != null ? admin.username() : admin.email());
        doc.setRemarks(remarks);
        doc.setUpdatedAt(Instant.now());
        PropertyDocument saved = documentRepository.save(doc);
        return new PropertyDocumentDto(
                saved.getId(), saved.getDocumentType(), saved.getDocumentName(),
                saved.isUploaded(), saved.getFileUrl(), saved.getVerificationStatus(),
                saved.getVerificationDate(), saved.getVerifiedBy(), saved.getRemarks()
        );
    }

    private Property findPropertyOrThrow(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Property not found with ID: " + id));
    }

    private void enforceOwnerOrAdmin(Property property, AuthenticatedPrincipal principal) {
        if (principal == null) {
            throw new AccessDeniedException("Authentication required.");
        }
        if (!isAssignedAgent(property, principal) && !principal.hasRole("ADMIN")) {
            throw new AccessDeniedException("You do not have permission to modify this property.");
        }
    }

    private boolean isAssignedAgent(Property property, AuthenticatedPrincipal principal) {
        if (property.getAgentId().equals(principal.userId())) {
            return true;
        }
        return property.getAgentEmail() != null
                && principal.email() != null
                && property.getAgentEmail().equalsIgnoreCase(principal.email());
    }

    private void validateCategoryAndTransaction(PropertyRequestDto req) {
        if (!VALID_CATEGORIES.contains(req.category().toUpperCase())) {
            throw new IllegalArgumentException("Unsupported property category: " + req.category());
        }
        if (!VALID_TRANSACTIONS.contains(req.transactionType().toUpperCase())) {
            throw new IllegalArgumentException("Unsupported transaction type: " + req.transactionType());
        }
    }

    private void applyRequestFields(Property p, PropertyRequestDto req) {
        p.setTitle(req.title().trim());
        p.setDescription(req.description().trim());
        p.setCategory(req.category().toUpperCase());
        p.setTransactionType(req.transactionType().toUpperCase());
        p.setPrice(req.price());
        p.setNegotiable(req.negotiable());
        p.setPropertyCondition(req.propertyCondition());
        p.setFurnishingStatus(req.furnishingStatus());
        p.setStateName(req.stateName().trim());
        p.setDistrict(req.district().trim());
        p.setCity(req.city().trim());
        p.setLocality(req.locality().trim());
        p.setFullAddress(req.fullAddress().trim());
        p.setPinCode(req.pinCode().trim());
        p.setLatitude(req.latitude());
        p.setLongitude(req.longitude());
        p.setBedrooms(req.bedrooms());
        p.setBathrooms(req.bathrooms());
        p.setBalconies(req.balconies());
        p.setFloorNumber(req.floorNumber());
        p.setTotalFloors(req.totalFloors());
        p.setParking(req.parking());
        p.setFacingDirection(req.facingDirection());
        p.setPropertyAge(req.propertyAge());
        p.setSocietyName(req.societyName());
        p.setMaintenanceCharges(req.maintenanceCharges());
        p.setMonthlyRent(req.monthlyRent());
        p.setSecurityDeposit(req.securityDeposit());
        p.setLeaseDurationMonths(req.leaseDurationMonths());
        p.setAvailableFrom(req.availableFrom());
        p.setLiftAvailable(req.liftAvailable());
        p.setWaterSupply(req.waterSupply());
        p.setSecurityAvailable(req.securityAvailable());
        p.setSurveyNumber(req.surveyNumber());
        p.setLandClassification(req.landClassification());
        p.setRoadAccess(req.roadAccess());
        p.setRoadWidthFt(req.roadWidthFt());
        p.setLandUse(req.landUse());
        p.setBoundaryDetails(req.boundaryDetails());
        p.setNearbyInfrastructure(req.nearbyInfrastructure());
        p.setNearbySchools(req.nearbySchools());
        p.setNearbyHospitals(req.nearbyHospitals());
        p.setNearbyTransport(req.nearbyTransport());
        p.setNearbyShopping(req.nearbyShopping());

        p.getAmenities().clear();
        if (req.amenities() != null) {
            for (String amenity : req.amenities()) {
                if (amenity != null && !amenity.isBlank()) {
                    p.getAmenities().add(new PropertyAmenity(p, amenity.trim()));
                }
            }
        }

        if (req.measurement() != null) {
            PropertyMeasurement m = p.getMeasurement() != null ? p.getMeasurement() : new PropertyMeasurement();
            m.setProperty(p);
            m.setDisplayUnit(req.measurement().displayUnit() != null ? req.measurement().displayUnit() : "SQ_FT");
            m.setCarpetArea(req.measurement().carpetArea());
            m.setBuiltUpArea(req.measurement().builtUpArea());
            m.setSuperBuiltUpArea(req.measurement().superBuiltUpArea());
            m.setBalconyArea(req.measurement().balconyArea());
            m.setPlotArea(req.measurement().plotArea());
            m.setPlotLength(req.measurement().plotLength());
            m.setPlotWidth(req.measurement().plotWidth());
            m.setNormalizedSqft(PropertyMapper.computeNormalizedSqft(req.measurement()));
            p.setMeasurement(m);
        }

        if (req.ownershipRecord() != null) {
            OwnershipRecord rec = p.getOwnershipRecord() != null ? p.getOwnershipRecord() : new OwnershipRecord();
            OwnershipRecordDto dto = req.ownershipRecord();
            rec.setProperty(p);
            rec.setOwnershipHistoryAvailable(dto.ownershipHistoryAvailable());
            rec.setNewlyDeveloped(dto.newlyDeveloped());
            rec.setPreviousTransfersCount(dto.previousTransfersCount());
            rec.setPreviousOwnershipPeriod(dto.previousOwnershipPeriod());
            rec.setLastTransferDate(dto.lastTransferDate());
            rec.setDeveloperName(dto.developerName());
            rec.setLandOwnershipInfo(dto.landOwnershipInfo());
            rec.setTitleStatus(dto.titleStatus());
            rec.setApprovals(dto.approvals());
            // Always start as PENDING_VERIFICATION or UNVERIFIED until authorized admin verifies
            rec.setDocumentaryVerificationStatus(dto.ownershipHistoryAvailable() ? "PENDING_VERIFICATION" : "UNVERIFIED");
            rec.setCurrentOwnershipStatus(dto.ownershipHistoryAvailable() ? "PENDING_VERIFICATION" : "UNVERIFIED");
            rec.setRedactedSummary(dto.redactedSummary());
            rec.setUpdatedAt(Instant.now());
            p.setOwnershipRecord(rec);
        }

        if (req.documents() != null) {
            p.getDocuments().clear();
            for (PropertyDocumentDto docDto : req.documents()) {
                PropertyDocument doc = new PropertyDocument();
                doc.setProperty(p);
                doc.setDocumentType(docDto.documentType());
                doc.setDocumentName(docDto.documentName());
                doc.setUploaded(docDto.uploaded());
                doc.setFileUrl(docDto.fileUrl());
                // Uploading never equals legal verification
                if ("NOT_APPLICABLE".equalsIgnoreCase(docDto.verificationStatus())) {
                    doc.setVerificationStatus("NOT_APPLICABLE");
                } else {
                    doc.setVerificationStatus(docDto.uploaded() ? "PENDING_VERIFICATION" : "NOT_UPLOADED");
                }
                doc.setRemarks(docDto.remarks());
                doc.setUpdatedAt(Instant.now());
                p.getDocuments().add(doc);
            }
        }
    }

    private void recordStatusChange(
            Long propertyId,
            String prevStatus,
            String newStatus,
            AuthenticatedPrincipal principal,
            String reason
    ) {
        PropertyStatusHistory history = new PropertyStatusHistory();
        history.setPropertyId(propertyId);
        history.setPreviousStatus(prevStatus);
        history.setNewStatus(newStatus);
        history.setChangedByUserId(principal != null ? principal.userId() : null);
        history.setChangedByRole(principal != null ? principal.primaryRole() : "SYSTEM");
        history.setReason(reason);
        statusHistoryRepository.save(history);
    }
}
