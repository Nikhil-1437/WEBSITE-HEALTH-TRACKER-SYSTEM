package com.cloud;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/monitor") // Base path aligned with frontend service
public class MonitoringController {

    private final MonitoringResultRepository repository;
    private final WebsiteRepository websiteRepository;
    private final UserRepository userRepository;

    public MonitoringController(MonitoringResultRepository repository, WebsiteRepository websiteRepository, UserRepository userRepository) {
        this.repository = repository;
        this.websiteRepository = websiteRepository;
        this.userRepository = userRepository;
    }

    // GET /api/monitor/history
    @GetMapping("/history")
    public List<MonitoringResult> getHistoricalData(
        @RequestParam String url,
        @RequestParam(defaultValue = "24") int hours) {
        
        Instant startTime = Instant.now().minus(hours, ChronoUnit.HOURS);
        return repository.findByWebsiteAndTimestampAfter(url, startTime);
    }

    // DTO for returning website summary data to the dashboard
    public static class WebsiteDto {
        public Long id;
        public String name;
        public String url;
        public String status; // up/down/degraded
        public Double responseTime; // ms
        public Instant lastChecked;
        public Double uptime; // percentage 0..100
    }

    // GET /api/monitor/websites
    @GetMapping("/websites")
    public List<WebsiteDto> getWebsites(@AuthenticationPrincipal UserDetails principal) {
        if (principal == null) {
            return List.of();
        }
        User user = userRepository.findByUsername(principal.getUsername())
                                  .orElse(null);
        if (user == null) {
            return List.of();
        }

        // Calculate 24-hour uptime for display on the cards
        Instant since = Instant.now().minus(24, ChronoUnit.HOURS);
        List<Website> sites = websiteRepository.findByUserId(user.getId());
        
        return sites.stream().map(site -> {
            WebsiteDto dto = new WebsiteDto();
            dto.id = site.getId();
            dto.name = site.getName();
            dto.url = site.getUrl();

            // Fetch latest status and latency
            MonitoringResult latest = repository.findTopByWebsiteOrderByTimestampDesc(site.getUrl());
            if (latest != null) {
                dto.status = latest.getStatus();
                dto.responseTime = latest.getLatency();
                dto.lastChecked = latest.getTimestamp();
            }

            // Calculate uptime percentage
            long total = repository.countByWebsiteAndTimestampAfter(site.getUrl(), since);
            if (total > 0) {
                long upCount = repository.countByWebsiteAndStatusAndTimestampAfter(site.getUrl(), "up", since);
                dto.uptime = (upCount * 100.0) / total;
            } else {
                dto.uptime = 100.0; // Assume 100% if no checks yet
            }
            return dto;
        }).toList();
    }

    // DTO for incoming website creation request
    public static class CreateWebsiteRequest {
        public String name;
        public String url;
    }

    // POST /api/monitor/websites
    @PostMapping("/websites")
    public Website createWebsite(@AuthenticationPrincipal UserDetails principal, @RequestBody CreateWebsiteRequest request) {
        User user = userRepository.findByUsername(principal.getUsername())
                                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        Website w = new Website();
        w.setName(request.name);
        w.setUrl(request.url);
        w.setUser(user);
        return websiteRepository.save(w);
    }

    /**
     * Retrieves daily aggregated statistics (uptime and latency) for charting.
     * Maps to frontend service call: /api/monitor/statistics?url=...&days=...
     */
    @GetMapping("/statistics")
    public List<UptimeStatistics> getStatistics(@RequestParam String url, @RequestParam int days) {
        Instant startTime = Instant.now().minus(days, ChronoUnit.DAYS);
        
        // This method relies on a native SQL query in the repository for performance
        return repository.findDailyStatistics(url, startTime); 
    }
}