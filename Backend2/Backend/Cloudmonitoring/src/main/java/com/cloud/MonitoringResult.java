package com.cloud;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "monitoring_results")
public class MonitoringResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String website;
    private Instant timestamp;
    private String status;
    private Integer statusCode;
    private Double latency;
    private String reason;

    // --- THIS IS THE MISSING PIECE ---
    // This creates the 'user' field that 'mappedBy' is looking for.
    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Constructors, Getters, and Setters...
    public MonitoringResult() {}

    // (Getters and Setters for all fields, including the new 'user' field)

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getStatusCode() { return statusCode; }
    public void setStatusCode(Integer statusCode) { this.statusCode = statusCode; }
    public Double getLatency() { return latency; }
    public void setLatency(Double latency) { this.latency = latency; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}

