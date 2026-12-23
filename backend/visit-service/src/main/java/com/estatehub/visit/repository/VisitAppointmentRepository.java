package com.estatehub.visit.repository;

import com.estatehub.visit.model.VisitAppointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface VisitAppointmentRepository extends JpaRepository<VisitAppointment, Long> {

    List<VisitAppointment> findByCustomerIdOrderByVisitDateDescSlotStartDesc(Long customerId);

    @Query("SELECT v FROM VisitAppointment v WHERE v.agentId = :agentId OR (:email IS NOT NULL AND LOWER(v.agentEmail) = LOWER(:email)) ORDER BY v.visitDate ASC, v.slotStart ASC")
    List<VisitAppointment> findForAgent(@Param("agentId") Long agentId, @Param("email") String email);

    List<VisitAppointment> findAllByOrderByVisitDateDescSlotStartDesc();

    List<VisitAppointment> findByAgentIdAndVisitDateAndStatusIn(Long agentId, LocalDate visitDate, Collection<String> statuses);

    List<VisitAppointment> findByPropertyIdAndVisitDateAndStatusIn(Long propertyId, LocalDate visitDate, Collection<String> statuses);

    Optional<VisitAppointment> findByIdempotencyKey(String idempotencyKey);

    boolean existsByActiveAgentSlotLockAndIdNot(String lockKey, Long id);

    boolean existsByActivePropertySlotLockAndIdNot(String lockKey, Long id);
}
