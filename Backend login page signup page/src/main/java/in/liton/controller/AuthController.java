package in.liton.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import in.liton.dto.LoginRequest;
import in.liton.entity.User;
import in.liton.enums.AccountStatus;
import in.liton.repository.UserRepository;
import in.liton.security.JwtUtil;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            String email = request.getEmail() == null ? "" : request.getEmail().trim().toLowerCase();
            String password = request.getPassword() == null ? "" : request.getPassword();

            if (email.isBlank() || password.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
            }

            Optional<User> maybeUser = userRepository.findByEmail(email);
            if (maybeUser.isEmpty()) {
                // don't reveal whether email exists — generic message
                return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
            }

            User user = maybeUser.get();

            // Check account verification
            if (user.getStatus() == AccountStatus.PENDING) {
                return ResponseEntity.status(403).body(Map.of("error", "Account not verified. Please verify OTP."));
            }

            String storedHash = user.getPassword();
            if (storedHash == null || storedHash.isBlank()) {
                return ResponseEntity.status(500).body(Map.of("error", "Account not properly configured"));
            }

            boolean matches = passwordEncoder.matches(password, storedHash);
            if (!matches) {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
            }

            // Generate token (subject = email). JwtUtil should handle signing + expiry.
            String token = jwtUtil.generateToken(email, "LOCAL");

            // Optionally include expiry (if JwtUtil exposes it or compute here)
            long expiresInMs = jwtUtil.getExpirationMs(); // implement this method if needed

            return ResponseEntity.ok(Map.of(
                "status", "ok",
                "message", "Login successful",
                "token", token,
                "expiresInMs", expiresInMs,
                "userId", user.getId(),
                "firstName", user.getFirstName(),
                "email", user.getEmail()
            ));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", "Server error"));
        }
    }
}