package com.estatehub.search.service;

import com.estatehub.search.exception.SearchServiceUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Optional;

/**
 * REST client communicating with property-service without touching its database directly.
 */
@Component
public class PropertySearchClient {

    private final RestClient restClient;
    private final String propertyServiceUrl;

    public PropertySearchClient(
            RestClient.Builder restClientBuilder,
            @Value("${estatehub.services.property-url:http://localhost:9003}") String propertyServiceUrl
    ) {
        this.restClient = restClientBuilder.build();
        this.propertyServiceUrl = propertyServiceUrl;
    }

    public Map<String, Object> searchProperties(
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
        UriComponentsBuilder builder = UriComponentsBuilder
                .fromHttpUrl(propertyServiceUrl + "/api/properties/search")
                .queryParamIfPresent("city", nonBlank(city))
                .queryParamIfPresent("locality", nonBlank(locality))
                .queryParamIfPresent("transactionType", nonBlank(transactionType))
                .queryParamIfPresent("category", nonBlank(category))
                .queryParamIfPresent("minPrice", Optional.ofNullable(minPrice))
                .queryParamIfPresent("maxPrice", Optional.ofNullable(maxPrice))
                .queryParamIfPresent("bedrooms", Optional.ofNullable(bedrooms))
                .queryParamIfPresent("bathrooms", Optional.ofNullable(bathrooms))
                .queryParamIfPresent("minAreaSqft", Optional.ofNullable(minAreaSqft))
                .queryParamIfPresent("maxAreaSqft", Optional.ofNullable(maxAreaSqft))
                .queryParamIfPresent("furnishing", nonBlank(furnishing))
                .queryParamIfPresent("propertyAge", nonBlank(propertyAge))
                .queryParamIfPresent("verifiedOnly", Optional.ofNullable(verifiedOnly))
                .queryParam("sort", sort != null ? sort : "newest")
                .queryParam("page", page)
                .queryParam("size", size);

        try {
            Map<String, Object> body = restClient.get()
                    .uri(builder.build().encode().toUri())
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            return body != null ? body : Map.of("content", java.util.List.of(), "totalElements", 0);
        } catch (RestClientException ex) {
            throw new SearchServiceUnavailableException(
                    "Property search backend is currently unavailable. Please try again shortly.",
                    ex
            );
        }
    }

    private Optional<String> nonBlank(String value) {
        return (value != null && !value.isBlank()) ? Optional.of(value.trim()) : Optional.empty();
    }
}
