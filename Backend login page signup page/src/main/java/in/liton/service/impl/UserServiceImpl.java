package in.liton.service.impl;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.liton.dto.RegisterRequest;
import in.liton.entity.User;
import in.liton.enums.AccountStatus;
import in.liton.repository.UserRepository;
import in.liton.service.UserService;
import in.liton.service.EmailService;

import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public UserServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    /**
     * Register new user:
     *  - validates passwords
     *  - checks uniqueness
     *  - hashes password
     *  - stores user with PENDING status and an OTP
     */
    @Override
    @Transactional
    public ResponseEntity<?> registerUser(RegisterRequest request) {
        try {
            // Basic validation (detailed validation via @Valid in controller)
            if (request.getPassword() == null || request.getConfirmPassword() == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password and confirmPassword are required"));
            }
            if (!request.getPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password and confirm password do not match"));
            }

            String email = request.getEmail() == null ? null : request.getEmail().trim().toLowerCase();
            if (email == null || email.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }

            // Optional: normalize phone (not required), validate if present
            String phone = request.getPhone() == null ? null : request.getPhone().trim();

            if (userRepository.existsByEmail(email)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email already registered"));
            }

            // Create and populate user entity
            User user = new User();
            user.setFirstName(request.getFirstName());
            user.setLastName(request.getLastName());
            user.setEmail(email);
            user.setPhone(phone);
            user.setCountry(request.getCountry());
            user.setStatus(AccountStatus.PENDING);

            // Hash password with BCrypt
            String hashed = passwordEncoder.encode(request.getPassword());
            user.setPassword(hashed);

            // Generate OTP + expiry
            String otp = generateOtp(6);
            user.setOtp(otp);
            user.setOtpExpiry(LocalDateTime.now().plus(10, ChronoUnit.MINUTES));

            // Persist user
            userRepository.save(user);

            // Send OTP email asynchronously (best-effort)
            try {
                // emailService.sendOtpEmail(...) should be annotated with @Async
                emailService.sendOtpEmail(email, otp);
            } catch (Exception e) {
                // Log but do not fail registration because of email problem
                System.err.println("Failed to send OTP email to " + email + ": " + e.getMessage());
            }

            // Return created (201) without sensitive data
            return ResponseEntity.status(201).body(Map.of(
                "status", "ok",
                "message", "User created. OTP will be sent to email if configured.",
                "email", email
            ));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", "Server error: " + ex.getMessage()));
        }
    }

    /**
     * Verify OTP and activate account
     */
    @Override
    @Transactional
    public ResponseEntity<?> verifyOtp(String email, String otp) {
        try {
            if (email == null || email.isBlank() || otp == null || otp.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and OTP are required"));
            }

            Optional<User> maybeUser = userRepository.findByEmail(email.trim().toLowerCase());
            if (maybeUser.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
            }

            User user = maybeUser.get();

            String savedOtp = user.getOtp();
            LocalDateTime expiry = user.getOtpExpiry();

            if (savedOtp == null || expiry == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "No OTP present for this user"));
            }

            if (!savedOtp.equals(otp)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid OTP"));
            }

            if (expiry.isBefore(LocalDateTime.now())) {
                return ResponseEntity.badRequest().body(Map.of("error", "OTP expired"));
            }

            // Activate user
            user.setStatus(AccountStatus.ACTIVE);
            user.setOtp(null);
            user.setOtpExpiry(null);
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("status", "ok", "message", "Account verified successfully"));
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", "Server error: " + ex.getMessage()));
        }
    }

    // Utility: numeric OTP generator using SecureRandom
    private String generateOtp(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(secureRandom.nextInt(10));
        }
        return sb.toString();
    }
}