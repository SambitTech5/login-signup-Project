package in.liton.security;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import in.liton.entity.User;
import in.liton.enums.AccountStatus;
import in.liton.repository.UserRepository;

@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    // Change this to match your frontend profile/success page
    private final String frontendProfileUrl = "http://localhost:5173/profile";

    public OAuth2LoginSuccessHandler(JwtUtil jwtUtil, UserRepository userRepository) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication)
            throws IOException, ServletException {

        // Ensure principal is OAuth2User
        if (!(authentication instanceof OAuth2AuthenticationToken)) {
            response.sendRedirect(frontendProfileUrl + "?error=not_oauth2");
            return;
        }

        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        String provider = oauthToken.getAuthorizedClientRegistrationId(); // "google", "microsoft", etc.

        OAuth2User oauthUser = (OAuth2User) oauthToken.getPrincipal();
        Map<String, Object> attrs = oauthUser.getAttributes();

        // Try common keys for email and name (Google / Microsoft / generic)
        String email = null;
        String name = null;

        if (attrs.get("email") != null) email = String.valueOf(attrs.get("email"));
        if (attrs.get("preferred_username") != null && email == null)
            email = String.valueOf(attrs.get("preferred_username"));
        if (attrs.get("upn") != null && email == null)
            email = String.valueOf(attrs.get("upn"));

        // name fields
        if (attrs.get("name") != null) name = String.valueOf(attrs.get("name"));
        else if (attrs.get("given_name") != null) name = String.valueOf(attrs.get("given_name"));
        else if (attrs.get("preferred_username") != null) name = String.valueOf(attrs.get("preferred_username"));

        if (email == null || email.isBlank()) {
            // no email -> can't proceed
            response.sendRedirect(frontendProfileUrl + "?error=no_email");
            return;
        }

        // Find or create user
        Optional<User> optionalUser = userRepository.findByEmail(email);
        User user;
        if (optionalUser.isPresent()) {
            user = optionalUser.get();
        } else {
            user = new User();
            user.setEmail(email);

            // split name into first/last
            if (name != null) {
                String[] parts = name.trim().split("\\s+", 2);
                user.setFirstName(parts.length > 0 ? parts[0] : name);
                user.setLastName(parts.length > 1 ? parts[1] : "");
            } else {
                user.setFirstName("");
                user.setLastName("");
            }

            user.setStatus(AccountStatus.ACTIVE);
            // do not set password here (it's OAuth account)
            userRepository.save(user);
        }

        // Generate JWT
        // NOTE: use whichever generateToken signature you implemented:
        // 1) If you have generateToken(String subject) -> use this:
        String token = jwtUtil.generateToken(user.getEmail());

        // 2) If you implemented generateToken(String subject, String provider) instead,
        //    comment out the previous line and uncomment the next:
        // String token = jwtUtil.generateToken(user.getEmail(), provider);

        // Build redirect URL to frontend with token & name
        String redirectUrl = UriComponentsBuilder.fromUriString(frontendProfileUrl)
                .queryParam("token", token)
                .queryParam("name", (name != null ? name : user.getFirstName() + " " + user.getLastName()))
                .build().toUriString();

        response.sendRedirect(redirectUrl);
    }
}