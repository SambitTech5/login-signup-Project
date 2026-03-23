package in.liton.service;

public interface EmailService {
    void sendOtpEmail(String toEmail, String otp);
}