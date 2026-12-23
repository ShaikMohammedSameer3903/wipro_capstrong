package com.estatehub.property.controller;

import com.estatehub.property.dto.HomeFitRecommendationDto;
import com.estatehub.property.dto.HomeFitRequestDto;
import com.estatehub.property.dto.HomeFitResponseDto;
import com.estatehub.property.dto.PropertyDetailDto;
import com.estatehub.property.dto.PropertyDocumentDto;
import com.estatehub.property.dto.PropertyImageDto;
import com.estatehub.property.dto.PropertyRequestDto;
import com.estatehub.property.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.estatehub.property.service.HomeFitService;
import com.estatehub.property.service.ImageStorageService;
import com.estatehub.property.service.PropertyManagementService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyManagementService propertyService;
    private final ImageStorageService imageStorageService;
    private final HomeFitService homeFitService;

    public PropertyController(
            PropertyManagementService propertyService,
            ImageStorageService imageStorageService,
            HomeFitService homeFitService
    ) {
        this.propertyService = propertyService;
        this.imageStorageService = imageStorageService;
        this.homeFitService = homeFitService;
    }

    @GetMapping
    public ResponseEntity<Page<PropertyDetailDto>> listActiveProperties(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(propertyService.listPublicActiveProperties(page, size));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<PropertyDetailDto>> searchProperties(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String locality,
            @RequestParam(required = false) String transactionType,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) Integer bathrooms,
            @RequestParam(required = false) BigDecimal minAreaSqft,
            @RequestParam(required = false) BigDecimal maxAreaSqft,
            @RequestParam(required = false) String furnishing,
            @RequestParam(required = false) String propertyAge,
            @RequestParam(required = false) Boolean verifiedOnly,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(propertyService.searchPublicActiveProperties(
                city, locality, transactionType, category,
                minPrice, maxPrice, bedrooms, bathrooms,
                minAreaSqft, maxAreaSqft, furnishing, propertyAge,
                verifiedOnly, sort, page, size
        ));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<List<PropertyDetailDto>> getMyProperties(
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(propertyService.getAgentProperties(principal));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PropertyDetailDto> getProperty(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(propertyService.getPropertyById(id, principal));
    }

    @GetMapping("/{id}/documents")
    public ResponseEntity<List<PropertyDocumentDto>> getPropertyDocuments(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(propertyService.getPropertyDocuments(id));
    }

    @PostMapping("/homefit-360")
    public ResponseEntity<HomeFitResponseDto> analyzeHomeFitPortfolio(
            @Valid @RequestBody(required = false) HomeFitRequestDto request
    ) {
        return ResponseEntity.ok(homeFitService.evaluatePortfolio(request));
    }

    @PostMapping("/{id}/homefit-360")
    public ResponseEntity<HomeFitRecommendationDto> analyzeHomeFitProperty(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) HomeFitRequestDto request
    ) {
        return ResponseEntity.ok(homeFitService.evaluateSingleProperty(id, request));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<PropertyDetailDto> createProperty(
            @Valid @RequestBody PropertyRequestDto request,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.createProperty(request, principal));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<PropertyDetailDto> updateProperty(
            @PathVariable Long id,
            @Valid @RequestBody PropertyRequestDto request,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(propertyService.updateProperty(id, request, principal));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<PropertyDetailDto> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.ok(propertyService.updateStatus(
                id,
                body.get("status"),
                body.get("reason"),
                principal
        ));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<Map<String, String>> archiveProperty(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        propertyService.archiveProperty(id, principal);
        return ResponseEntity.ok(Map.of("message", "Property archived successfully."));
    }

    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<List<PropertyImageDto>> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") MultipartFile[] files,
            @RequestParam(required = false) Integer coverIndex,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.uploadImages(id, files, coverIndex, principal));
    }

    @DeleteMapping("/{id}/images/{imageId}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<Map<String, String>> deleteImage(
            @PathVariable Long id,
            @PathVariable Long imageId,
            @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        propertyService.deleteImage(id, imageId, principal);
        return ResponseEntity.ok(Map.of("message", "Property image removed."));
    }

    @GetMapping("/uploads/{propertyId}/{fileName}")
    public ResponseEntity<Resource> serveUploadedImage(
            @PathVariable Long propertyId,
            @PathVariable String fileName
    ) {
        Resource resource = imageStorageService.loadPropertyImage(propertyId, fileName);
        MediaType contentType = MediaType.IMAGE_JPEG;
        try {
            String probed = Files.probeContentType(resource.getFile().toPath());
            if (probed != null) {
                contentType = MediaType.parseMediaType(probed);
            }
        } catch (Exception ignored) {
            // Fallback to image/jpeg
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .contentType(contentType)
                .body(resource);
    }
}
