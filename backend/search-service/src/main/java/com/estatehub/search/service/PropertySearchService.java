package com.estatehub.search.service;

import com.estatehub.search.model.SearchQueryLog;
import com.estatehub.search.repository.SearchQueryLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;

@Service
public class PropertySearchService {

    private final PropertySearchClient propertySearchClient;
    private final SearchQueryLogRepository queryLogRepository;

    public PropertySearchService(
            PropertySearchClient propertySearchClient,
            SearchQueryLogRepository queryLogRepository
    ) {
        this.propertySearchClient = propertySearchClient;
        this.queryLogRepository = queryLogRepository;
    }

    @Transactional
    public Map<String, Object> search(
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
            String sort,
            int page,
            int size
    ) {
        Map<String, Object> response = propertySearchClient.searchProperties(
                city, locality, transactionType, category,
                minPrice, maxPrice, bedrooms, bathrooms,
                minAreaSqft, maxAreaSqft, furnishing, propertyAge,
                verifiedOnly, sort, page, size
        );

        long totalElements = 0L;
        Object rawTotal = response.get("totalElements");
        if (rawTotal instanceof Number number) {
            totalElements = number.longValue();
        }

        SearchQueryLog log = new SearchQueryLog();
        log.setCity(city);
        log.setLocality(locality);
        log.setTransactionType(transactionType);
        log.setCategory(category);
        log.setBedrooms(bedrooms);
        log.setMinPrice(minPrice);
        log.setMaxPrice(maxPrice);
        log.setResultsCount(totalElements);
        queryLogRepository.save(log);

        return response;
    }
}
