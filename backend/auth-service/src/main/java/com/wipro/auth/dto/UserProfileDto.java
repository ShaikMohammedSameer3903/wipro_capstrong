package com.wipro.auth.dto;

import com.wipro.auth.model.Role;
import com.wipro.auth.model.User;

import java.util.List;

public record UserProfileDto(
        Long id,
        String username,
        String email,
        String phone,
        String primaryRole,
        List<String> roles,
        boolean emailVerified,
        String oauthProvider,
        boolean needsRoleSelection,
        String accountStatus,
        boolean biometricEnrolled
) {
    public static UserProfileDto from(User user) {
        List<String> roleNames = user.getRoles().stream()
                .map(Role::getName)
                .sorted()
                .toList();
        if (roleNames.isEmpty()) {
            roleNames = List.of("CUSTOMER");
        }
        return new UserProfileDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getPhone(),
                roleNames.get(0),
                roleNames,
                user.isEmailVerified(),
                user.getOauthProvider(),
                user.isNeedsRoleSelection(),
                user.getAccountStatus(),
                user.isBiometricEnrolled()
        );
    }
}
