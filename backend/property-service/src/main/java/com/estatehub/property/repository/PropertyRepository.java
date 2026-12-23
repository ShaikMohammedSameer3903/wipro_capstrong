package com.estatehub.property.repository;

import com.estatehub.property.model.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {
    Page<Property> findByStatusAndArchivedFalse(String status, Pageable pageable);
    List<Property> findByStatusAndArchivedFalse(String status);
    Page<Property> findByArchivedFalse(Pageable pageable);
    List<Property> findByArchivedFalse();
    List<Property> findByAgentIdAndArchivedFalseOrderByUpdatedAtDesc(Long agentId);

    @Query("SELECT p FROM Property p WHERE p.archived = false AND (p.agentId = :agentId OR (:email IS NOT NULL AND LOWER(p.agentEmail) = LOWER(:email))) ORDER BY p.updatedAt DESC")
    List<Property> findForAgent(@Param("agentId") Long agentId, @Param("email") String email);

    Page<Property> findByStatusAndArchivedFalseOrderByCreatedAtDesc(String status, Pageable pageable);
    long countByStatusAndArchivedFalse(String status);
}
