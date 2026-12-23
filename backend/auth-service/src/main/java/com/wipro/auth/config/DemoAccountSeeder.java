package com.wipro.auth.config;

import com.wipro.auth.model.Role;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.RoleRepository;
import com.wipro.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

/**
 * Seeds clearly labelled demonstration accounts (Admin, Agent, Customer) on startup
 * if they do not already exist, so evaluators can immediately sign in to all portals.
 */
@Component
public class DemoAccountSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final boolean enabled;

    public DemoAccountSeeder(
            UserRepository userRepository,
            RoleRepository roleRepository,
            BCryptPasswordEncoder passwordEncoder,
            @Value("${estatehub.demo-seed.enabled:true}") boolean enabled
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
    }

    @Override
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        seedAccount("EstateHub Admin", "admin@estatehub.example.com", "Admin@1234", "ADMIN", "+91 9000000001");
        seedAccount("Ramesh Babu Koneru", "ramesh.agent@estatehub.example.com", "Agent@1234", "AGENT", "+91 9848011122");
        seedAccount("Ananya Customer", "customer@estatehub.example.com", "Customer@1234", "CUSTOMER", "+91 9848099988");
    }

    private void seedAccount(String username, String email, String rawPassword, String roleName, String phone) {
        if (userRepository.findByEmailIgnoreCase(email).isPresent() || userRepository.existsByUsername(username)) {
            return;
        }
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(new Role(roleName)));

        User user = new User(username, email, passwordEncoder.encode(rawPassword));
        user.setPhone(phone);
        user.setEmailVerified(true);
        user.setAccountStatus("ACTIVE");
        user.setOauthProvider("LOCAL");
        user.setRoles(new HashSet<>(Set.of(role)));
        userRepository.save(user);
    }
}
