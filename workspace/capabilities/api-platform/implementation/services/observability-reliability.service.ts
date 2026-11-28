import { EvidenceService } from "../utils/acaas-evidence.utils.ts";

export interface ErrorRateMetric {
  readonly metric_id: string;
  readonly capability_id: string;
  readonly error_count: number;
  readonly total_requests: number;
  readonly error_rate: number;
  readonly window_start_utc: string;
  readonly window_end_utc: string;
}

export interface LatencyMetric {
  readonly metric_id: string;
  readonly capability_id: string;
  readonly p50_latency_ms: number;
  readonly p95_latency_ms: number;
  readonly p99_latency_ms: number;
  readonly average_latency_ms: number;
  readonly window_start_utc: string;
  readonly window_end_utc: string;
}

export interface AvailabilityMetric {
  readonly metric_id: string;
  readonly capability_id: string;
  readonly uptime_percentage: number;
  readonly downtime_seconds: number;
  readonly total_window_seconds: number;
  readonly window_start_utc: string;
  readonly window_end_utc: string;
}

export class ObservabilityReliabilityService {
  private readonly evidenceService: EvidenceService;
  private readonly errorRateMetrics: ErrorRateMetric[];
  private readonly latencyMetrics: LatencyMetric[];
  private readonly availabilityMetrics: AvailabilityMetric[];

  constructor(evidenceService: EvidenceService) {
    this.evidenceService = evidenceService;
    this.errorRateMetrics = [];
    this.latencyMetrics = [];
    this.availabilityMetrics = [];
  }

  public recordErrorRateMetric(capabilityId: string, errorCount: number, totalRequests: number): void {
    const errorRate = totalRequests > 0 ? errorCount / totalRequests : 0;
    const metric: ErrorRateMetric = {
      metric_id: `ERROR-RATE-${Date.now()}`,
      capability_id: capabilityId,
      error_count: errorCount,
      total_requests: totalRequests,
      error_rate: errorRate,
      window_start_utc: new Date(Date.now() - 3600000).toISOString(),
      window_end_utc: new Date().toISOString(),
    };

    this.errorRateMetrics.push(metric);
    this.evidenceService.recordRuntimeInvocation({
      capability_id: "OBSERVABILITY-RELIABILITY",
      operation: "RECORD_ERROR_RATE",
      parameters: {
        capability_id: capabilityId,
        error_count: errorCount,
        total_requests: totalRequests,
        error_rate: errorRate,
      },
      timestamp_utc: new Date().toISOString(),
    });
  }

  public recordLatencyMetric(capabilityId: string, p50: number, p95: number, p99: number, average: number): void {
    const metric: LatencyMetric = {
      metric_id: `LATENCY-${Date.now()}`,
      capability_id: capabilityId,
      p50_latency_ms: p50,
      p95_latency_ms: p95,
      p99_latency_ms: p99,
      average_latency_ms: average,
      window_start_utc: new Date(Date.now() - 3600000).toISOString(),
      window_end_utc: new Date().toISOString(),
    };

    this.latencyMetrics.push(metric);
    this.evidenceService.recordRuntimeInvocation({
      capability_id: "OBSERVABILITY-RELIABILITY",
      operation: "RECORD_LATENCY",
      parameters: {
        capability_id: capabilityId,
        p50_latency_ms: p50,
        p95_latency_ms: p95,
        p99_latency_ms: p99,
        average_latency_ms: average,
      },
      timestamp_utc: new Date().toISOString(),
    });
  }

  public recordAvailabilityMetric(capabilityId: string, uptimePercentage: number, downtimeSeconds: number, totalWindowSeconds: number): void {
    const metric: AvailabilityMetric = {
      metric_id: `AVAILABILITY-${Date.now()}`,
      capability_id: capabilityId,
      uptime_percentage: uptimePercentage,
      downtime_seconds: downtimeSeconds,
      total_window_seconds: totalWindowSeconds,
      window_start_utc: new Date(Date.now() - 3600000).toISOString(),
      window_end_utc: new Date().toISOString(),
    };

    this.availabilityMetrics.push(metric);
    this.evidenceService.recordRuntimeInvocation({
      capability_id: "OBSERVABILITY-RELIABILITY",
      operation: "RECORD_AVAILABILITY",
      parameters: {
        capability_id: capabilityId,
        uptime_percentage: uptimePercentage,
        downtime_seconds: downtimeSeconds,
        total_window_seconds: totalWindowSeconds,
      },
      timestamp_utc: new Date().toISOString(),
    });
  }

  public getErrorRateMetrics(capabilityId?: string): ErrorRateMetric[] {
    if (capabilityId) {
      return this.errorRateMetrics.filter(metric => metric.capability_id === capabilityId);
    }
    return [...this.errorRateMetrics];
  }

  public getLatencyMetrics(capabilityId?: string): LatencyMetric[] {
    if (capabilityId) {
      return this.latencyMetrics.filter(metric => metric.capability_id === capabilityId);
    }
    return [...this.latencyMetrics];
  }

  public getAvailabilityMetrics(capabilityId?: string): AvailabilityMetric[] {
    if (capabilityId) {
      return this.availabilityMetrics.filter(metric => metric.capability_id === capabilityId);
    }
    return [...this.availabilityMetrics];
  }

  public getCurrentReliabilityStatus(capabilityId: string): {
    error_rate: number;
    p95_latency_ms: number;
    uptime_percentage: number;
    status: "HEALTHY" | "DEGRADED" | "UNHEALTHY";
  } {
    const latestErrorRate = this.errorRateMetrics
      .filter(m => m.capability_id === capabilityId)
      .sort((a, b) => new Date(b.window_end_utc).getTime() - new Date(a.window_end_utc).getTime())[0];
    
    const latestLatency = this.latencyMetrics
      .filter(m => m.capability_id === capabilityId)
      .sort((a, b) => new Date(b.window_end_utc).getTime() - new Date(a.window_end_utc).getTime())[0];
    
    const latestAvailability = this.availabilityMetrics
      .filter(m => m.capability_id === capabilityId)
      .sort((a, b) => new Date(b.window_end_utc).getTime() - new Date(a.window_end_utc).getTime())[0];

    const errorRate = latestErrorRate?.error_rate ?? 0;
    const p95Latency = latestLatency?.p95_latency_ms ?? 0;
    const uptime = latestAvailability?.uptime_percentage ?? 100;

    let status: "HEALTHY" | "DEGRADED" | "UNHEALTHY" = "HEALTHY";
    if (errorRate > 0.05 || p95Latency > 1000 || uptime < 99.9) {
      status = "DEGRADED";
    }
    if (errorRate > 0.1 || p95Latency > 5000 || uptime < 99) {
      status = "UNHEALTHY";
    }

    return {
      error_rate: errorRate,
      p95_latency_ms: p95Latency,
      uptime_percentage: uptime,
      status,
    };
  }
}