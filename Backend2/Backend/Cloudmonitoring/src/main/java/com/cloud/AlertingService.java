package com.cloud;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class AlertingService {

    // Spring Boot automatically creates this bean for you because of the starter and properties
    private final JavaMailSender mailSender;

    // Injects the recipient's email from application.properties
    @Value("${alert.recipient.email}")
    private String recipientEmail;

    @Autowired
    public AlertingService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Sends an alert email for a website status change.
     * @param subject The subject of the email
     * @param body The content of the email
     */
    public void sendEmailAlert(String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(recipientEmail);
            message.setSubject(subject);
            message.setText(body);
            // The from address is automatically set from the 'spring.mail.username' property
            
            mailSender.send(message);
            System.out.println("Email alert sent successfully!");
        } catch (Exception e) {
            System.err.println("Failed to send email alert: " + e.getMessage());
        }
    }
}