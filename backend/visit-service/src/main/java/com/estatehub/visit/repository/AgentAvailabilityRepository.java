package com.estatehub.visit.repository;

import com.estatehub.visit.model.AgentAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AgentAvailabilityRepository extends JpaRepository<AgentAvailability, Long> {

    List<AgentAvailability> findByAgentIdOrderByDayOfWeekAsc(Long agentId);

    Optional<AgentAvailability> findByAgentIdAndDayOfWeek(Long agentId, Integer dayOfWeek);
}
