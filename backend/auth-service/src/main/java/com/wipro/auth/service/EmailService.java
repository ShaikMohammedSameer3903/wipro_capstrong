package com.wipro.auth.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends transactional authentication emails via configured SMTP (Gmail).
 */
@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public boolean isConfigured() {
        return mailUsername != null && !mailUsername.isBlank()
                && !mailUsername.startsWith("your-")
                && mailPassword != null && !mailPassword.isBlank()
                && !mailPassword.startsWith("your-");
    }

    public void sendPasswordResetOtp(String toEmail, String otp, long expiryMinutes) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(toEmail);
        message.setSubject("EstateHub — Your Password Reset OTP");
        message.setText(
                "Hello,\n\n"
                + "Use the following 6-digit OTP to reset your EstateHub password:\n\n"
                + otp + "\n\n"
                + "This code will expire in " + expiryMinutes + " minutes.\n"
                + "If you did not request a password reset, please ignore this email.\n"
        );
        mailSender.send(message);
    }

    public void sendPasswordResetLink(String toEmail, String resetLink, long expiryMinutes) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(toEmail);
        message.setSubject("EstateHub — Reset Your Password");
        message.setText(
                "Hello,\n\n"
                + "Click the link below to reset your EstateHub password (expires in " + expiryMinutes + " minutes):\n\n"
                + resetLink + "\n\n"
                + "If you did not request this, please ignore this email.\n"
        );
        mailSender.send(message);
    }

    public void sendEmailVerificationLink(String toEmail, String name, String verifyLink) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(toEmail);
        message.setSubject("EstateHub — Verify Your Email Address");
        message.setText(
                "Hello " + name + ",\n\n"
                + "Welcome to EstateHub! Please verify your email address using the link below:\n\n"
                + verifyLink + "\n\n"
                + "This link expires in 24 hours.\n"
        );
        mailSender.send(message);
    }
}
