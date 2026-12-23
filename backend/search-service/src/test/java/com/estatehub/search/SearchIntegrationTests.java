package com.estatehub.search;

import com.estatehub.search.exception.SearchServiceUnavailableException;
import com.estatehub.search.repository.SearchQueryLogRepository;
import com.estatehub.search.service.PropertySearchClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SearchIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private SearchQueryLogRepository logRepository;

    @MockBean
    private PropertySearchClient propertySearchClient;

    @Test
    void searchForwardsFiltersLogsQueryAndReturnsResults() throws Exception {
        when(propertySearchClient.searchProperties(
                any(), any(), any(), any(),
                any(), any(), any(), any(),
                any(), any(), any(), any(),
                any(), any(), anyInt(), anyInt()
        )).thenReturn(Map.of(
                "content", List.of(Map.of("id", 1001, "propertyCode", "EH-1001", "city", "Vijayawada")),
                "totalElements", 1,
                "totalPages", 1,
                "number", 0,
                "size", 12
        ));

        mockMvc.perform(get("/api/search")
                        .param("city", "Vijayawada")
                        .param("category", "APARTMENT")
                        .param("bedrooms", "2")
                        .param("transactionType", "BUY")
                        .param("minPrice", "3000000")
                        .param("maxPrice", "6000000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].propertyCode").value("EH-1001"));

        assertThat(logRepository.count()).isEqualTo(1);
    }

    @Test
    void returns503WhenPropertyServiceIsUnavailable() throws Exception {
        when(propertySearchClient.searchProperties(
                any(), any(), any(), any(),
                any(), any(), any(), any(),
                any(), any(), any(), any(),
                any(), any(), anyInt(), anyInt()
        )).thenThrow(new SearchServiceUnavailableException("Property search backend is currently unavailable.", new RuntimeException("down")));

        mockMvc.perform(get("/api/search").param("city", "Vijayawada"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("Service Unavailable"));
    }
}
