package in.liton.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import in.liton.dto.RegisterRequest;
import in.liton.service.UserService;
import in.liton.service.EmailService;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:3000") // optional if you already have global CORS
@RestController
@RequestMapping("/api")
public class RegistrationController {

    private final UserService userService;
    private final EmailService emailService;

    public RegistrationController(UserService userService,
                                  EmailService emailService) {
        this.userService = userService;
        this.emailService = emailService;
    }

    /**
     * Register a new user.
     * Expects JSON body matching RegisterRequest DTO (firstName,lastName,email,phone,country,password,confirmPassword).
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest request) {
        try {
            return userService.registerUser(request);
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body("Server error: " + ex.getMessage());
        }
    }

    /**
     * Verify OTP sent to user's email.
     * Example: POST /api/verifyOtp?email=foo@bar.com&otp=123456
     */
    @PostMapping("/verifyOtp")
    public ResponseEntity<?> verifyOtp(@RequestParam String email,
                                       @RequestParam String otp) {
        try {
            return userService.verifyOtp(email, otp);
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body("Server error: " + ex.getMessage());
        }
    }

    /**
     * Simple test endpoint to verify mail sending from server.
     * Remove or protect in production.
     */
    @GetMapping("/test-mail")
    public ResponseEntity<?> testMail() {
        try {
            emailService.sendOtpEmail("anotheremail@gmail.com", "123456");
            return ResponseEntity.ok("Mail Sent");
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body("Mail send failed: " + ex.getMessage());
        }
    }
}