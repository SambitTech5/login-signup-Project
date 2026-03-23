package in.liton.service;

import org.springframework.http.ResponseEntity;

import in.liton.dto.RegisterRequest;

public interface UserService {
	ResponseEntity<?> registerUser(RegisterRequest request);
	 ResponseEntity<?> verifyOtp(String email, String otp);

}
