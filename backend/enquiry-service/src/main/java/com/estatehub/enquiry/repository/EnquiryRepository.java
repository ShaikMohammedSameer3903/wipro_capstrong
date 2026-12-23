package com.estatehub.enquiry.repository;

import com.estatehub.enquiry.model.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    Optional<Enquiry> findByIdempotencyKey(String idempotencyKey);
    List<Enquiry> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Enquiry> findByAgentIdOrderByCreatedAtDesc(Long agentId);

    @Query("SELECT e FROM Enquiry e WHERE e.agentId = :agentId OR (:email IS NOT NULL AND LOWER(e.agentEmail) = LOWER(:email)) ORDER BY e.createdAt DESC")
    List<Enquiry> findForAgent(@Param("agentId") Long agentId, @Param("email") String email);

    List<Enquiry> findAllByOrderByCreatedAtDesc();
}
