// src/main/java/in/liton/controller/UserController.java
package in.liton.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import in.liton.entity.User;
import in.liton.repository.UserRepository;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Public test endpoint
    @GetMapping("/public/hello")
    public String hello() {
        return "Backend working 👍";
    }

    // Logged-in user endpoint (VERY IMPORTANT)
    @GetMapping("/me")
    public User getCurrentUser(Authentication authentication) {

        if (authentication == null)
            return null;

        String email = authentication.getName(); // comes from JWT / OAuth2
        return userRepository.findByEmail(email).orElse(null);
    }
}