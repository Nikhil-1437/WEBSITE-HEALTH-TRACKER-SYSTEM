// UptimeStatistics.java
package com.cloud;

// Interface to hold the aggregated data points for the frontend charts
public interface UptimeStatistics {
    String getDate(); // The date string (e.g., YYYY-MM-DD)
    Double getUptimePercentage();
    Double getAverageResponseTime();
    Long getTotalChecks();
    Long getSuccessfulChecks();
}