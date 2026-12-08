package edu.iiitb.academicerp.controller;

import edu.iiitb.academicerp.dto.UserInfoResponse;
import edu.iiitb.academicerp.entity.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AuthController {

    /** Tells the front-end who is logged in and with which role. 401 when nobody is. */
    @GetMapping("/me")
    public UserInfoResponse me(@AuthenticationPrincipal OidcUser user) {
        String role = user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_" + Role.ADMIN)) ? Role.ADMIN : Role.USER;
        return new UserInfoResponse(user.getEmail(), user.getFullName(), user.getPicture(), role);
    }
}
