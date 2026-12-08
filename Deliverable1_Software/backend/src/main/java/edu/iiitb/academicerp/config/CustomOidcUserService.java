package edu.iiitb.academicerp.config;

import edu.iiitb.academicerp.entity.AppUser;
import edu.iiitb.academicerp.entity.Role;
import edu.iiitb.academicerp.repository.AppUserRepository;
import edu.iiitb.academicerp.repository.RoleRepository;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * After Google has authenticated the person, decide their ROLE from our own database.
 * Known e-mail -> stored role. Unknown verified e-mail -> registered as a normal USER.
 */
@Service
public class CustomOidcUserService extends OidcUserService {

    private final AppUserRepository users;
    private final RoleRepository roles;

    public CustomOidcUserService(AppUserRepository users, RoleRepository roles) {
        this.users = users;
        this.roles = roles;
    }

    @Override
    @Transactional
    public OidcUser loadUser(OidcUserRequest request) throws OAuth2AuthenticationException {
        OidcUser google = super.loadUser(request);

        String email = google.getEmail();
        if (email == null || !Boolean.TRUE.equals(google.getEmailVerified())) {
            throw new OAuth2AuthenticationException(new OAuth2Error("email_not_verified"),
                    "Your Google account must have a verified e-mail address.");
        }

        AppUser appUser = users.findByEmailIgnoreCase(email).orElseGet(() -> registerAsUser(email));
        List<GrantedAuthority> authorities =
                List.of(new SimpleGrantedAuthority("ROLE_" + appUser.getRole().getRoleName()));

        return new DefaultOidcUser(authorities, google.getIdToken(), google.getUserInfo(), "email");
    }

    private AppUser registerAsUser(String email) {
        Role userRole = roles.findByRoleName(Role.USER)
                .orElseThrow(() -> new IllegalStateException("Role USER is missing. Run insert_academic_erp.sql."));
        return users.save(new AppUser(email.toLowerCase(), userRole));
    }
}
