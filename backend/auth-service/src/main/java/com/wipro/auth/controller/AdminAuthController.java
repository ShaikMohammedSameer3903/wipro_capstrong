package com.wipro.auth.controller;

import com.wipro.auth.model.AuthSecurityEvent;
import com.wipro.auth.model.Role;
import com.wipro.auth.model.SystemSetting;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.AuthSecurityEventRepository;
import com.wipro.auth.repository.SystemSettingRepository;
import com.wipro.auth.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/auth/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAuthController {

    private final UserRepository userRepository;
    private final AuthSecurityEventRepository securityEventRepository;
    private final SystemSettingRepository settingRepository;

    public AdminAuthController(
            UserRepository userRepository,
            AuthSecurityEventRepository securityEventRepository,
            SystemSettingRepository settingRepository
    ) {
        this.userRepository = userRepository;
        this.securityEventRepository = securityEventRepository;
        this.settingRepository = settingRepository;
    }

    public record AdminUserSummaryDto(
            Long id,
            String username,
            String email,
            String phone,
            List<String> roles,
            String accountStatus,
            boolean emailVerified,
            String oauthProvider,
            Instant createdAt
    ) {
    }

    public record UpdateUserStatusRequest(@NotBlank String status) {
    }

    public record SystemSettingsDto(
            String siteName,
            String supportEmail,
            boolean requirePropertyApproval,
            @Min(1) @Max(25) int maxImagesPerProperty,
            boolean allowAgentRegistration,
            boolean maintenanceMode,
            Instant updatedAt
    ) {
    }

    public record UpdateSettingsRequest(
            @NotBlank String siteName,
            @NotBlank @Email String supportEmail,
            boolean requirePropertyApproval,
            @Min(1) @Max(25) int maxImagesPerProperty,
            boolean allowAgentRegistration,
            boolean maintenanceMode
    ) {
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserSummaryDto>> listAllUsers() {
        List<AdminUserSummaryDto> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(u -> new AdminUserSummaryDto(
                        u.getId(),
                        u.getUsername(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getRoles().stream().map(Role::getName).sorted().toList(),
                        u.getAccountStatus(),
                        u.isEmailVerified(),
                        u.getOauthProvider(),
                        u.getCreatedAt()
                ))
                .toList();
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            Authentication authentication
    ) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("User not found."));

        if (authentication != null && authentication.getPrincipal() instanceof User currentAdmin
                && currentAdmin.getId().equals(target.getId())
                && "SUSPENDED".equalsIgnoreCase(request.status())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Admins cannot suspend their own account."));
        }

        String normalizedStatus = "SUSPENDED".equalsIgnoreCase(request.status()) ? "SUSPENDED" : "ACTIVE";
        target.setAccountStatus(normalizedStatus);
        User saved = userRepository.save(target);

        String adminEmail = authentication != null ? authentication.getName() : "admin";
        securityEventRepository.save(new AuthSecurityEvent(
                saved.getId(),
                saved.getEmail(),
                null,
                "SUSPENDED".equals(normalizedStatus) ? "ADMIN_SUSPEND_USER" : "ADMIN_ACTIVATE_USER",
                "SUSPENDED".equals(normalizedStatus) ? "HIGH" : "LOW",
                "Account status changed to " + normalizedStatus + " by " + adminEmail
        ));

        return ResponseEntity.ok(new AdminUserSummaryDto(
                saved.getId(),
                saved.getUsername(),
                saved.getEmail(),
                saved.getPhone(),
                saved.getRoles().stream().map(Role::getName).sorted().toList(),
                saved.getAccountStatus(),
                saved.isEmailVerified(),
                saved.getOauthProvider(),
                saved.getCreatedAt()
        ));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuthSecurityEvent>> listAuditLogs() {
        return ResponseEntity.ok(securityEventRepository.findTop100ByOrderByCreatedAtDesc());
    }

    @GetMapping("/settings")
    public ResponseEntity<SystemSettingsDto> getSettings() {
        SystemSetting s = settingRepository.findById(1L).orElseGet(() -> settingRepository.save(new SystemSetting()));
        return ResponseEntity.ok(new SystemSettingsDto(
                s.getSiteName(),
                s.getSupportEmail(),
                s.isRequirePropertyApproval(),
                s.getMaxImagesPerProperty(),
                s.isAllowAgentRegistration(),
                s.isMaintenanceMode(),
                s.getUpdatedAt()
        ));
    }

    @PutMapping("/settings")
    public ResponseEntity<SystemSettingsDto> updateSettings(
            @Valid @RequestBody UpdateSettingsRequest request,
            Authentication authentication
    ) {
        SystemSetting s = settingRepository.findById(1L).orElseGet(SystemSetting::new);
        s.setId(1L);
        s.setSiteName(request.siteName().trim());
        s.setSupportEmail(request.supportEmail().trim());
        s.setRequirePropertyApproval(request.requirePropertyApproval());
        s.setMaxImagesPerProperty(request.maxImagesPerProperty());
        s.setAllowAgentRegistration(request.allowAgentRegistration());
        s.setMaintenanceMode(request.maintenanceMode());
        SystemSetting saved = settingRepository.save(s);

        securityEventRepository.save(new AuthSecurityEvent(
                null,
                authentication != null ? authentication.getName() : "admin",
                null,
                "ADMIN_SETTINGS_UPDATED",
                "MEDIUM",
                "Platform system settings updated"
        ));

        return ResponseEntity.ok(new SystemSettingsDto(
                saved.getSiteName(),
                saved.getSupportEmail(),
                saved.isRequirePropertyApproval(),
                saved.getMaxImagesPerProperty(),
                saved.isAllowAgentRegistration(),
                saved.isMaintenanceMode(),
                saved.getUpdatedAt()
        ));
    }
}
