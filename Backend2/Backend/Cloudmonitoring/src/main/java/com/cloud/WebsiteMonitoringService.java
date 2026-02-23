package com.cloud;

import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.List;

@Service
public class WebsiteMonitoringService {

    private final WebsiteRepository websiteRepository;
    private final MonitoringResultRepository resultRepository;
    private final AlertingService alertingService;
    private final RestTemplate restTemplate;

    // Inject all required components
    public WebsiteMonitoringService(
        WebsiteRepository websiteRepository,
        MonitoringResultRepository resultRepository,
        AlertingService alertingService,
        RestTemplate restTemplate) {
        
        this.websiteRepository = websiteRepository;
        this.resultRepository = resultRepository;
        this.alertingService = alertingService;
        this.restTemplate = restTemplate;
    }

    // Runs based on the 'monitoring.interval.seconds' property in application.properties
    @Scheduled(fixedRateString = "${monitoring.interval.seconds}000")
    public void checkAllWebsites() {
        // 1. Fetch all websites to monitor
        List<Website> websites = websiteRepository.findAll();
        
        for (Website website : websites) {
            MonitoringResult newResult = performCheck(website);
            
            // 2. Get previous status for alerting
            MonitoringResult latestResult = resultRepository.findTopByWebsiteOrderByTimestampDesc(website.getUrl());
            String previousStatus = latestResult != null ? latestResult.getStatus() : "unknown";
            
            // 3. Save the new result
            resultRepository.save(newResult);
            
            // 4. Check for status change and alert
            checkForAlert(website, previousStatus, newResult);
        }
    }

    private MonitoringResult performCheck(Website website) {
        MonitoringResult result = new MonitoringResult();
        result.setUser(website.getUser()); // Important for multi-tenancy
        result.setWebsite(website.getUrl());
        result.setTimestamp(Instant.now());
        
        long startTime = System.currentTimeMillis();
        
        try {
            // Make an HTTP GET request
            ResponseEntity<String> response = restTemplate.getForEntity(website.getUrl(), String.class);
            long endTime = System.currentTimeMillis();
            
            // Success case
            result.setStatus("up");
            result.setStatusCode(response.getStatusCode().value());
            result.setLatency((double) (endTime - startTime));
            result.setReason("OK");

        } catch (ResourceAccessException e) {
            long endTime = System.currentTimeMillis();

            // Down case: Connection failure, DNS error, or timeout
            result.setStatus("down");
            result.setStatusCode(0); // Use 0 or -1 for non-HTTP response errors
            result.setLatency((double) (endTime - startTime));
            result.setReason("Connection Failed/Timeout: " + e.getLocalizedMessage());

        } catch (Exception e) {
            long endTime = System.currentTimeMillis();
            
            // Other potential errors (e.g., unexpected SSL issue)
            result.setStatus("down");
            result.setStatusCode(-1);
            result.setLatency((double) (endTime - startTime));
            result.setReason("Other Error: " + e.getLocalizedMessage());
        }

        return result;
    }
    
    private void checkForAlert(Website website, String previousStatus, MonitoringResult newResult) {
        String currentStatus = newResult.getStatus();
        String websiteUrl = website.getUrl();
        String userEmail = website.getUser().getEmail(); // Assuming User entity has getEmail()

        // Alert if status changed from UP to DOWN
        if (previousStatus.equals("up") && currentStatus.equals("down")) {
            String subject = "🚨 DOWN Alert: " + websiteUrl;
            String body = String.format(
                "The website %s is now DOWN.\nStatus Code: %d\nReason: %s\nTime: %s",
                websiteUrl, newResult.getStatusCode(), newResult.getReason(), newResult.getTimestamp()
            );
            // In a full application, you'd send the alert to the user's email, not a fixed recipient.
            // For simplicity with AlertingService.java, we'll use the injected recipient for now.
            // A more advanced AlertingService would take a target email.
            alertingService.sendEmailAlert(subject, body);
            
        // Alert if status changed from DOWN to UP
        } else if (previousStatus.equals("down") && currentStatus.equals("up")) {
            String subject = "✅ UP Alert: " + websiteUrl;
            String body = String.format(
                "The website %s is now UP again!\nResponse Time: %.2f ms\nTime: %s",
                websiteUrl, newResult.getLatency(), newResult.getTimestamp()
            );
            alertingService.sendEmailAlert(subject, body);
        }
    }
}