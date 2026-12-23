package com.estatehub.user.controller;

import com.estatehub.user.dto.UserDtos.AgentProfileDto;
import com.estatehub.user.service.UserDomainService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/agents")
public class AgentController {

    private final UserDomainService userDomainService;

    public AgentController(UserDomainService userDomainService) {
        this.userDomainService = userDomainService;
    }

    @GetMapping
    public ResponseEntity<List<AgentProfileDto>> listVerifiedAgents() {
        return ResponseEntity.ok(userDomainService.listVerifiedAgents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AgentProfileDto> getAgent(@PathVariable Long id) {
        return ResponseEntity.ok(userDomainService.getPublicAgentById(id));
    }
}
