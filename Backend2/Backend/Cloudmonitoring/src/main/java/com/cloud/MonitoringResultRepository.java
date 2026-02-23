// MonitoringResultRepository.java

package com.cloud;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.time.Instant;

@Repository
public interface MonitoringResultRepository extends JpaRepository<MonitoringResult, Long> {
    
    // Existing methods (omitted for brevity)
    List<MonitoringResult> findByWebsiteAndTimestampAfter(String website, Instant timestamp);
    MonitoringResult findTopByWebsiteOrderByTimestampDesc(String website);
    long countByWebsiteAndTimestampAfter(String website, Instant timestamp);
    long countByWebsiteAndStatusAndTimestampAfter(String website, String status, Instant timestamp);

    /**
     * Aggregates monitoring results into daily statistics for charting.
     * NOTE: This version uses MySQL-compatible date functions.
     */
    /**
     * Aggregates monitoring results into daily statistics for charting.
     * NOTE: This version is compatible with MySQL's ONLY_FULL_GROUP_BY mode.
     */
    @Query(value = """
        SELECT 
            DATE_FORMAT(r.timestamp, '%Y-%m-%d') AS date,
            (SUM(CASE WHEN r.status = 'up' THEN 1 ELSE 0 END) * 100.0) / COUNT(r.id) AS uptimePercentage,
            AVG(r.latency) AS averageResponseTime,
            COUNT(r.id) AS totalChecks,
            SUM(CASE WHEN r.status = 'up' THEN 1 ELSE 0 END) AS successfulChecks
        FROM monitoring_results r
        WHERE r.website = ?1 AND r.timestamp >= ?2
        GROUP BY date
        ORDER BY date
    """, nativeQuery = true)
    List<UptimeStatistics> findDailyStatistics(String website, Instant startTime);
}