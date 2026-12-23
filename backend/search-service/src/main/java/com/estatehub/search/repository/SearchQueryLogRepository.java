package com.estatehub.search.repository;

import com.estatehub.search.model.SearchQueryLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SearchQueryLogRepository extends JpaRepository<SearchQueryLog, Long> {
}
