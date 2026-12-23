package com.estatehub.user.controller;

import com.estatehub.user.dto.UserDtos.AgentProfileDto;
import com.estatehub.user.dto.UserDtos.CustomerProfileDto;
import com.estatehub.user.service.UserDomainService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserDomainService userDomainService;

    public AdminUserController(UserDomainService userDomainService) {
        this.userDomainService = userDomainService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<CustomerProfileDto>> listCustomers() {
        return ResponseEntity.ok(userDomainService.adminListCustomers());
    }

    @GetMapping("/agents")
    public ResponseEntity<List<AgentProfileDto>> listAgents() {
        return ResponseEntity.ok(userDomainService.adminListAgents());
    }

    @PutMapping("/agents/{id}/verify")
    public ResponseEntity<AgentProfileDto> verifyAgent(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String status = body != null ? body.getOrDefault("status", "VERIFIED") : "VERIFIED";
        return ResponseEntity.ok(userDomainService.adminVerifyAgent(id, status));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<CustomerProfileDto> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(userDomainService.adminUpdateCustomerStatus(id, body.get("status")));
    }

    @PutMapping("/agents/{id}/status")
    public ResponseEntity<AgentProfileDto> updateAgentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(userDomainService.adminUpdateAgentAccountStatus(id, body.get("status")));
    }
}
