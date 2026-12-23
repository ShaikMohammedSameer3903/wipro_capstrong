package com.wipro.auth;

import com.wipro.auth.model.Role;
import com.wipro.auth.model.User;
import com.wipro.auth.repository.RoleRepository;
import com.wipro.auth.repository.UserRepository;
import com.wipro.auth.security.GoogleOAuth2Service;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class GoogleOAuth2ServiceTests {

    @Autowired
    private GoogleOAuth2Service googleOAuth2Service;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @MockBean
    private JavaMailSender javaMailSender;

    @Test
    void rejectsUnverifiedGoogleEmail() {
        assertThatThrownBy(() -> googleOAuth2Service.processGoogleLogin(
                "google-sub-123", "unverified@gmail.com", false, "Test User"
        )).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("not verified");
    }

    @Test
    void createsNewGoogleUserRequiringRoleSelectionAndUpdatesRole() {
        var outcome = googleOAuth2Service.processGoogleLogin(
                "google-sub-new-1", "newgoogle@gmail.com", true, "Lakshmi Narayana"
        );

        assertThat(outcome).isInstanceOf(GoogleOAuth2Service.OAuthOutcome.Authenticated.class);
        var authenticated = (GoogleOAuth2Service.OAuthOutcome.Authenticated) outcome;
        assertThat(authenticated.needsRoleSelection()).isTrue();
        assertThat(authenticated.user().isEmailVerified()).isTrue();
        assertThat(authenticated.user().getOauthProvider()).isEqualTo("GOOGLE");

        User updated = googleOAuth2Service.completeRoleSelection(authenticated.user().getId(), "AGENT");
        assertThat(updated.getPrimaryRole()).isEqualTo("AGENT");
        assertThat(updated.isNeedsRoleSelection()).isFalse();
    }

    @Test
    void requiresPasswordConfirmationToLinkExistingLocalAccount() {
        Role customerRole = roleRepository.findByName("CUSTOMER")
                .orElseGet(() -> roleRepository.save(new Role("CUSTOMER")));
        User localUser = new User("Existing Local", "local@gmail.com", passwordEncoder.encode("LocalPass1@"));
        localUser.setOauthProvider("LOCAL");
        localUser.setAccountStatus("ACTIVE");
        localUser.setRoles(new java.util.HashSet<>(Set.of(customerRole)));
        userRepository.save(localUser);

        var outcome = googleOAuth2Service.processGoogleLogin(
                "google-sub-local-9", "local@gmail.com", true, "Existing Local"
        );

        assertThat(outcome).isInstanceOf(GoogleOAuth2Service.OAuthOutcome.LinkRequired.class);
        var linkRequired = (GoogleOAuth2Service.OAuthOutcome.LinkRequired) outcome;

        assertThatThrownBy(() -> googleOAuth2Service.linkGoogleAccountWithPassword(
                linkRequired.linkToken(), "WrongPassword!"
        )).isInstanceOf(IllegalArgumentException.class);

        User linked = googleOAuth2Service.linkGoogleAccountWithPassword(
                linkRequired.linkToken(), "LocalPass1@"
        );
        assertThat(linked.getOauthProvider()).isEqualTo("GOOGLE");
        assertThat(linked.getOauthSubject()).isEqualTo("google-sub-local-9");
    }
}
