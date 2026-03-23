package in.liton.security.oauth2.userinfo;

import java.util.Map;

public class OAuth2UserInfoFactory {

    public static OAuth2UserInfo getOAuth2UserInfo(String registrationId, Map<String, Object> attributes) {

        if (registrationId.equalsIgnoreCase("google")) {
            return new GoogleOAuth2UserInfo(attributes);
        } 
        else if (registrationId.equalsIgnoreCase("microsoft")) {
            return new MicrosoftOAuth2UserInfo(attributes);
        }

        throw new RuntimeException("Login provider not supported");
    }
}