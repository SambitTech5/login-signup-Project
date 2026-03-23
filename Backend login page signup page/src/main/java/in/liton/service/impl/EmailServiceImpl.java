package in.liton.service.impl;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import in.liton.service.EmailService;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;
    private final String defaultFrom;

    // Constructor injection (safer & testable)
    public EmailServiceImpl(JavaMailSender mailSender,
                            @Value("${spring.mail.username}") String defaultFrom) {
        this.mailSender = mailSender;
        this.defaultFrom = defaultFrom;
    }

    @Override
    @Async
    public void sendOtpEmail(String toEmail, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("**************************Add Your Email id ");
            message.setTo(toEmail);
            message.setSubject("Your OTP for Registration");
            message.setText("Your OTP is: " + otp + " (valid for 10 minutes)");
            mailSender.send(message);
            log.info("OTP email sent to {} (otp hidden)", toEmail);
        } catch (Exception ex) {
            // log full exception for debugging; don't expose OTP in logs
            log.error("Failed to send OTP email to {}: {}", toEmail, ex.getMessage(), ex);
            // Do not rethrow if you want registration to succeed despite email failure.
        }
    }
}