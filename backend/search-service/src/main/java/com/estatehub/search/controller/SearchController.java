package com.estatehub.search.controller;

import com.estatehub.search.service.PropertySearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final PropertySearchService propertySearchService;

    public SearchController(PropertySearchService propertySearchService) {
        this.propertySearchService = propertySearchService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> searchProperties(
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
        return ResponseEntity.ok(propertySearchService.search(
                city, locality, transactionType, category,
                minPrice, maxPrice, bedrooms, bathrooms,
                minAreaSqft, maxAreaSqft, furnishing, propertyAge,
                verifiedOnly, sort, page, size
        ));
    }
}
