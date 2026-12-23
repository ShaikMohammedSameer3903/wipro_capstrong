package com.estatehub.user.controller;

import com.estatehub.user.dto.UserDtos.*;
import com.estatehub.user.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.estatehub.user.service.UserDomainService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserDomainService userDomainService;

    public UserController(UserDomainService userDomainService) {
        this.userDomainService = userDomainService;
    }

    @GetMapping("/me")
    public ResponseEntity<CustomerProfileDto> getMyProfile(@AuthenticationPrincipal AuthenticatedPrincipal principal) {
        return ResponseEntity.ok(userDomainService.getOrCreateCustomerProfile(principal));
    }

    @PutMapping("/me")
    public ResponseEntity<CustomerProfileDto> updateMyProfile(
            @AuthenticationPrincipal AuthenticatedPrincipal principal,
            @RequestBody UpdateCustomerProfileRequest req
    ) {
        return ResponseEntity.ok(userDomainService.updateCustomerProfile(principal, req));
    }

    @GetMapping("/agent-profile")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<AgentProfileDto> getMyAgentProfile(@AuthenticationPrincipal AuthenticatedPrincipal principal) {
        return ResponseEntity.ok(userDomainService.getOrCreateAgentProfile(principal));
    }

    @PutMapping("/agent-profile")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    public ResponseEntity<AgentProfileDto> updateMyAgentProfile(
            @AuthenticationPrincipal AuthenticatedPrincipal principal,
            @RequestBody UpdateAgentProfileRequest req
    ) {
        return ResponseEntity.ok(userDomainService.updateAgentProfile(principal, req));
    }

    @GetMapping("/favourites")
    public ResponseEntity<List<FavouriteDto>> listFavourites(@AuthenticationPrincipal AuthenticatedPrincipal principal) {
        return ResponseEntity.ok(userDomainService.listFavourites(principal.userId()));
    }

    @PostMapping("/favourites")
    public ResponseEntity<FavouriteDto> addFavourite(
            @AuthenticationPrincipal AuthenticatedPrincipal principal,
            @RequestBody FavouriteRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userDomainService.addFavourite(principal.userId(), req));
    }

    @DeleteMapping("/favourites/{propertyId}")
    public ResponseEntity<Map<String, String>> removeFavourite(
            @AuthenticationPrincipal AuthenticatedPrincipal principal,
            @PathVariable Long propertyId
    ) {
        userDomainService.removeFavourite(principal.userId(), propertyId);
        return ResponseEntity.ok(Map.of("message", "Removed from favourites."));
    }

    @GetMapping("/comparisons")
    public ResponseEntity<List<ComparisonDto>> listComparisons(@AuthenticationPrincipal AuthenticatedPrincipal principal) {
        return ResponseEntity.ok(userDomainService.listComparisons(principal.userId()));
    }

    @PostMapping("/comparisons")
    public ResponseEntity<ComparisonDto> addComparison(
            @AuthenticationPrincipal AuthenticatedPrincipal principal,
            @RequestBody ComparisonRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userDomainService.addComparison(principal.userId(), req));
    }

    @DeleteMapping("/comparisons/{propertyId}")
    public ResponseEntity<Map<String, String>> removeComparison(
            @AuthenticationPrincipal AuthenticatedPrincipal principal,
            @PathVariable Long propertyId
    ) {
        userDomainService.removeComparison(principal.userId(), propertyId);
        return ResponseEntity.ok(Map.of("message", "Removed from comparison list."));
    }
}
