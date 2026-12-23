package com.estatehub.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final String fromAddress;

    public EmailNotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${estatehub.mail.enabled:false}") boolean mailEnabled,
            @Value("${spring.mail.username:noreply@estatehub.local}") String fromAddress
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.fromAddress = (fromAddress == null || fromAddress.isBlank()) ? "noreply@estatehub.local" : fromAddress;
    }

    public boolean trySendEmail(String recipientEmail, String subject, String body) {
        if (!mailEnabled || recipientEmail == null || recipientEmail.isBlank()) {
            return false;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            return false;
        }
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(fromAddress);
            mail.setTo(recipientEmail.trim());
            mail.setSubject("[EstateHub] " + subject);
            mail.setText(body);
            mailSender.send(mail);
            return true;
        } catch (MailException ex) {
            log.warn("Unable to send notification email to {}: {}", recipientEmail, ex.getMessage());
            return false;
        }
    }
}
