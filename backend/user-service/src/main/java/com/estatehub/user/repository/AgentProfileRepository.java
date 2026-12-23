package com.estatehub.user.repository;

import com.estatehub.user.model.AgentProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AgentProfileRepository extends JpaRepository<AgentProfile, Long> {
    Optional<AgentProfile> findByUserId(Long userId);
    Optional<AgentProfile> findByEmailIgnoreCase(String email);
    List<AgentProfile> findByVerificationStatusAndAccountStatusOrderByExperienceYearsDesc(
            String verificationStatus,
            String accountStatus
    );
    List<AgentProfile> findAllByOrderByCreatedAtDesc();
}
