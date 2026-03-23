package in.liton.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

import in.liton.security.oauth2.CustomOAuth2UserService;

@Configuration
public class OAuth2SecurityConfig {

    private final CustomOAuth2UserService customOAuth2UserService;
    private final OAuth2LoginSuccessHandler successHandler;

    public OAuth2SecurityConfig(CustomOAuth2UserService customOAuth2UserService,
                                OAuth2LoginSuccessHandler successHandler) {
        this.customOAuth2UserService = customOAuth2UserService;
        this.successHandler = successHandler;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            // we use JWT -> no session
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .csrf(csrf -> csrf.disable())

            .authorizeHttpRequests(auth -> auth
                    .requestMatchers(
                            "/",
                            "/error",
                            "/api/**",
                            "/oauth2/**",
                            "/login/**"
                    ).permitAll()
                    .anyRequest().authenticated()
            )

            // GOOGLE LOGIN
            .oauth2Login(oauth -> oauth
                    .authorizationEndpoint(endpoint ->
                            endpoint.baseUri("/oauth2/authorization")
                    )
                    .userInfoEndpoint(user ->
                            user.userService(customOAuth2UserService)
                    )
                    .successHandler(successHandler)
            )

            // disable default login page (important)
            .formLogin(form -> form.disable())
            .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}