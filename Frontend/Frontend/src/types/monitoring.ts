export interface Website {
  id: number; // aligns with backend Long id
  name: string;
  url: string;
  // Optional properties populated by monitoring summaries, not required on create/list
  status?: 'up' | 'down' | 'degraded';
  lastChecked?: Date;
  responseTime?: number;
  uptime?: number;
}

export interface UptimeCheck {
  id: string;
  websiteId: string;
  status: 'up' | 'down' | 'degraded';
  responseTime: number;
  statusCode: number;
  checkedAt: Date;
  errorMessage?: string;
}

export interface UptimeStatistics {
  date: string;
  uptimePercentage: number;
  averageResponseTime: number;
  totalChecks: number;
  successfulChecks: number;
}

export interface DateRange {
  start: Date;
  end: Date;
}
