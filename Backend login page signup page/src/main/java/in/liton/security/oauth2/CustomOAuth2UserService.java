package in.liton.security.oauth2;

import java.util.Optional;

import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import in.liton.entity.AuthProvider;
import in.liton.entity.User;
import in.liton.enums.AccountStatus;
import in.liton.repository.UserRepository;
import in.liton.security.JwtUtil;
import in.liton.security.oauth2.userinfo.OAuth2UserInfo;
import in.liton.security.oauth2.userinfo.OAuth2UserInfoFactory;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public CustomOAuth2UserService(UserRepository userRepository, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest request) throws OAuth2AuthenticationException {

        OAuth2User oAuth2User = super.loadUser(request);

        String providerName = request.getClientRegistration().getRegistrationId();
        AuthProvider provider = AuthProvider.valueOf(providerName.toUpperCase());

        OAuth2UserInfo userInfo =
                OAuth2UserInfoFactory.getOAuth2UserInfo(providerName, oAuth2User.getAttributes());

        String email = userInfo.getEmail();
        String providerId = userInfo.getId();

        if (email == null) {
            throw new OAuth2AuthenticationException("Email not found from OAuth provider");
        }

        Optional<User> userOptional =
                userRepository.findByProviderAndProviderId(provider, providerId);

        User user;

        // FIRST LOGIN → REGISTER USER
        if (userOptional.isEmpty()) {

            user = new User();
            user.setEmail(email);
            user.setFirstName(userInfo.getName());
            user.setProvider(provider);
            user.setProviderId(providerId);
            user.setEmailVerified(true);
            user.setStatus(AccountStatus.ACTIVE);
            user.setProfilePicture(userInfo.getImageUrl());

            userRepository.save(user);
        }
        else {
            user = userOptional.get();
        }

        // Generate JWT
        String token = jwtUtil.generateToken(user.getEmail(), user.getProvider().name());
        System.out.println("JWT Generated: " + token);

        return oAuth2User;
    }
}