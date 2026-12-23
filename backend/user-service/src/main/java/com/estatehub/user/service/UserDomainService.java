package com.estatehub.user.service;

import com.estatehub.user.dto.UserDtos.*;
import com.estatehub.user.model.*;
import com.estatehub.user.repository.*;
import com.estatehub.user.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class UserDomainService {

    private static final int MAX_COMPARISON_ITEMS = 4;

    private final CustomerProfileRepository customerRepo;
    private final AgentProfileRepository agentRepo;
    private final PropertyFavouriteRepository favouriteRepo;
    private final PropertyComparisonRepository comparisonRepo;

    public UserDomainService(
            CustomerProfileRepository customerRepo,
            AgentProfileRepository agentRepo,
            PropertyFavouriteRepository favouriteRepo,
            PropertyComparisonRepository comparisonRepo
    ) {
        this.customerRepo = customerRepo;
        this.agentRepo = agentRepo;
        this.favouriteRepo = favouriteRepo;
        this.comparisonRepo = comparisonRepo;
    }

    @Transactional
    public CustomerProfileDto getOrCreateCustomerProfile(AuthenticatedPrincipal principal) {
        CustomerProfile profile = customerRepo.findByUserId(principal.userId())
                .orElseGet(() -> {
                    CustomerProfile created = new CustomerProfile();
                    created.setUserId(principal.userId());
                    created.setFullName(principal.username() != null ? principal.username() : principal.email());
                    created.setEmail(principal.email() != null ? principal.email() : "user@estatehub.example.com");
                    return customerRepo.save(created);
                });
        return toCustomerDto(profile);
    }

    @Transactional
    public CustomerProfileDto updateCustomerProfile(AuthenticatedPrincipal principal, UpdateCustomerProfileRequest req) {
        CustomerProfile profile = customerRepo.findByUserId(principal.userId())
                .orElseGet(() -> {
                    CustomerProfile created = new CustomerProfile();
                    created.setUserId(principal.userId());
                    created.setEmail(principal.email() != null ? principal.email() : "user@estatehub.example.com");
                    return created;
                });
        if (req.fullName() != null && !req.fullName().isBlank()) profile.setFullName(req.fullName().trim());
        if (profile.getFullName() == null) profile.setFullName(principal.username() != null ? principal.username() : "EstateHub User");
        if (req.phone() != null) profile.setPhone(req.phone().trim());
        if (req.preferredCity() != null) profile.setPreferredCity(req.preferredCity().trim());
        if (req.preferredLocality() != null) profile.setPreferredLocality(req.preferredLocality().trim());
        if (req.profileImageUrl() != null) profile.setProfileImageUrl(req.profileImageUrl().trim());
        return toCustomerDto(customerRepo.save(profile));
    }

    @Transactional
    public AgentProfileDto getOrCreateAgentProfile(AuthenticatedPrincipal principal) {
        AgentProfile profile = findAgentProfileForPrincipal(principal)
                .orElseGet(() -> {
                    AgentProfile created = new AgentProfile();
                    created.setUserId(principal.userId());
                    created.setFullName(principal.username() != null ? principal.username() : principal.email());
                    created.setEmail(principal.email() != null ? principal.email() : "agent@estatehub.example.com");
                    created.setVerificationStatus("PENDING");
                    return agentRepo.save(created);
                });
        return toAgentDto(profile);
    }

    @Transactional
    public AgentProfileDto updateAgentProfile(AuthenticatedPrincipal principal, UpdateAgentProfileRequest req) {
        AgentProfile profile = findAgentProfileForPrincipal(principal)
                .orElseGet(() -> {
                    AgentProfile created = new AgentProfile();
                    created.setUserId(principal.userId());
                    created.setEmail(principal.email() != null ? principal.email() : "agent@estatehub.example.com");
                    return created;
                });
        if (req.fullName() != null && !req.fullName().isBlank()) profile.setFullName(req.fullName().trim());
        if (profile.getFullName() == null) profile.setFullName(principal.username() != null ? principal.username() : "Agent");
        if (req.phone() != null) profile.setPhone(req.phone().trim());
        if (req.agencyName() != null) profile.setAgencyName(req.agencyName().trim());
        if (req.reraRegistrationNumber() != null) profile.setReraRegistrationNumber(req.reraRegistrationNumber().trim());
        if (req.experienceYears() != null) profile.setExperienceYears(Math.max(0, req.experienceYears()));
        if (req.city() != null && !req.city().isBlank()) profile.setCity(req.city().trim());
        if (req.primaryLocality() != null) profile.setPrimaryLocality(req.primaryLocality().trim());
        if (req.bio() != null) profile.setBio(req.bio().trim());
        if (req.profileImageUrl() != null) profile.setProfileImageUrl(req.profileImageUrl().trim());
        if (req.verificationDocumentUrl() != null && !req.verificationDocumentUrl().isBlank()) {
            profile.setVerificationDocumentUrl(req.verificationDocumentUrl().trim());
            // Submitting documents sets PENDING; only Admin can mark VERIFIED
            if (!"VERIFIED".equalsIgnoreCase(profile.getVerificationStatus())) {
                profile.setVerificationStatus("PENDING");
            }
        }
        return toAgentDto(agentRepo.save(profile));
    }

    private Optional<AgentProfile> findAgentProfileForPrincipal(AuthenticatedPrincipal principal) {
        return agentRepo.findByUserId(principal.userId())
                .or(() -> (principal.email() != null && !principal.email().isBlank())
                        ? agentRepo.findByEmailIgnoreCase(principal.email())
                        : Optional.empty());
    }

    @Transactional(readOnly = true)
    public List<AgentProfileDto> listVerifiedAgents() {
        return agentRepo.findByVerificationStatusAndAccountStatusOrderByExperienceYearsDesc("VERIFIED", "ACTIVE")
                .stream()
                .map(this::toAgentDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public AgentProfileDto getPublicAgentById(Long id) {
        AgentProfile profile = agentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Agent not found with ID: " + id));
        return toAgentDto(profile);
    }

    @Transactional(readOnly = true)
    public List<FavouriteDto> listFavourites(Long userId) {
        return favouriteRepo.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toFavDto).toList();
    }

    @Transactional
    public FavouriteDto addFavourite(Long userId, FavouriteRequest req) {
        PropertyFavourite fav = favouriteRepo.findByUserIdAndPropertyId(userId, req.propertyId())
                .orElseGet(PropertyFavourite::new);
        fav.setUserId(userId);
        fav.setPropertyId(req.propertyId());
        fav.setPropertyCode(req.propertyCode());
        fav.setPropertyTitle(req.propertyTitle());
        fav.setCategory(req.category());
        fav.setTransactionType(req.transactionType());
        fav.setPrice(req.price());
        fav.setCity(req.city());
        fav.setLocality(req.locality());
        fav.setCoverImageUrl(req.coverImageUrl());
        return toFavDto(favouriteRepo.save(fav));
    }

    @Transactional
    public void removeFavourite(Long userId, Long propertyId) {
        favouriteRepo.deleteByUserIdAndPropertyId(userId, propertyId);
    }

    @Transactional(readOnly = true)
    public List<ComparisonDto> listComparisons(Long userId) {
        return comparisonRepo.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toCmpDto).toList();
    }

    @Transactional
    public ComparisonDto addComparison(Long userId, ComparisonRequest req) {
        var existingOpt = comparisonRepo.findByUserIdAndPropertyId(userId, req.propertyId());
        if (existingOpt.isPresent()) {
            return toCmpDto(existingOpt.get());
        }
        if (comparisonRepo.countByUserId(userId) >= MAX_COMPARISON_ITEMS) {
            throw new IllegalArgumentException("You can compare at most 4 properties at a time.");
        }
        PropertyComparison cmp = new PropertyComparison();
        cmp.setUserId(userId);
        cmp.setPropertyId(req.propertyId());
        cmp.setPropertyCode(req.propertyCode());
        cmp.setPropertyTitle(req.propertyTitle());
        cmp.setCategory(req.category());
        cmp.setTransactionType(req.transactionType());
        cmp.setPrice(req.price());
        cmp.setCity(req.city());
        cmp.setLocality(req.locality());
        cmp.setBedrooms(req.bedrooms());
        cmp.setBathrooms(req.bathrooms());
        cmp.setAreaDisplay(req.areaDisplay());
        cmp.setVerificationStatus(req.verificationStatus() != null ? req.verificationStatus() : "PENDING_VERIFICATION");
        cmp.setCoverImageUrl(req.coverImageUrl());
        return toCmpDto(comparisonRepo.save(cmp));
    }

    @Transactional
    public void removeComparison(Long userId, Long propertyId) {
        comparisonRepo.deleteByUserIdAndPropertyId(userId, propertyId);
    }

    @Transactional(readOnly = true)
    public List<CustomerProfileDto> adminListCustomers() {
        return customerRepo.findAll().stream().map(this::toCustomerDto).toList();
    }

    @Transactional(readOnly = true)
    public List<AgentProfileDto> adminListAgents() {
        return agentRepo.findAllByOrderByCreatedAtDesc().stream().map(this::toAgentDto).toList();
    }

    @Transactional
    public AgentProfileDto adminVerifyAgent(Long agentProfileId, String status) {
        AgentProfile profile = agentRepo.findById(agentProfileId)
                .orElseThrow(() -> new NoSuchElementException("Agent profile not found."));
        String normalized = "VERIFIED".equalsIgnoreCase(status) ? "VERIFIED" : "REJECTED";
        profile.setVerificationStatus(normalized);
        return toAgentDto(agentRepo.save(profile));
    }

    @Transactional
    public CustomerProfileDto adminUpdateCustomerStatus(Long customerProfileId, String status) {
        CustomerProfile profile = customerRepo.findById(customerProfileId)
                .orElseThrow(() -> new NoSuchElementException("Customer profile not found."));
        profile.setAccountStatus("SUSPENDED".equalsIgnoreCase(status) ? "SUSPENDED" : "ACTIVE");
        return toCustomerDto(customerRepo.save(profile));
    }

    @Transactional
    public AgentProfileDto adminUpdateAgentAccountStatus(Long agentProfileId, String status) {
        AgentProfile profile = agentRepo.findById(agentProfileId)
                .orElseThrow(() -> new NoSuchElementException("Agent profile not found."));
        profile.setAccountStatus("SUSPENDED".equalsIgnoreCase(status) ? "SUSPENDED" : "ACTIVE");
        return toAgentDto(agentRepo.save(profile));
    }

    private CustomerProfileDto toCustomerDto(CustomerProfile p) {
        return new CustomerProfileDto(p.getId(), p.getUserId(), p.getFullName(), p.getEmail(),
                p.getPhone(), p.getPreferredCity(), p.getPreferredLocality(), p.getProfileImageUrl(), p.getAccountStatus());
    }

    private AgentProfileDto toAgentDto(AgentProfile a) {
        return new AgentProfileDto(a.getId(), a.getUserId(), a.getFullName(), a.getEmail(), a.getPhone(),
                a.getAgencyName(), a.getReraRegistrationNumber(), a.getExperienceYears(), a.getCity(),
                a.getPrimaryLocality(), a.getBio(), a.getProfileImageUrl(), a.getVerificationStatus(),
                a.getVerificationDocumentUrl(), a.getAccountStatus());
    }

    private FavouriteDto toFavDto(PropertyFavourite f) {
        return new FavouriteDto(f.getId(), f.getPropertyId(), f.getPropertyCode(), f.getPropertyTitle(),
                f.getCategory(), f.getTransactionType(), f.getPrice(), f.getCity(), f.getLocality(),
                f.getCoverImageUrl(), f.getCreatedAt());
    }

    private ComparisonDto toCmpDto(PropertyComparison c) {
        return new ComparisonDto(c.getId(), c.getPropertyId(), c.getPropertyCode(), c.getPropertyTitle(),
                c.getCategory(), c.getTransactionType(), c.getPrice(), c.getCity(), c.getLocality(),
                c.getBedrooms(), c.getBathrooms(), c.getAreaDisplay(), c.getVerificationStatus(),
                c.getCoverImageUrl(), c.getCreatedAt());
    }
}
