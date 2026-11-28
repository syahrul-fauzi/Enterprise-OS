import { randomUUID } from "crypto";
import { getNow } from "@repo/core-kernel/time/time.provider.js";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry.js";
import { workRepository } from "@capabilities/work-core/implementation/repository/index.js";
import { evidenceRegistryService } from "@capabilities/evidence-registry/implementation/services/index.js";
import { workflowEngineService } from "@capabilities/workflow-engine/implementation/service.js";
import { agentOrchestrationService } from "@capabilities/agent-orchestration/implementation/services/index.js";
import { requirementManagementService } from "@capabilities/requirement-management/implementation/services/index.js";
import { traceabilityMatrixService } from "@capabilities/requirements-traceability-matrix/implementation/services/index.js";
import { acaasEvidenceUtils } from "@capabilities/api-platform/implementation/utils/acaas-evidence.utils.js";

export interface ObservableLog {
  readonly id: string;
  readonly timestamp: string;
  readonly level: "info" | "warn" | "error" | "debug";
  readonly message: string;
  readonly attributes?: Record<string, any>;
}

export interface ObservableMetric {
  readonly id: string;
  readonly timestamp: string;
  readonly name: string;
  readonly value: number;
  readonly unit: string;
  readonly attributes?: Record<string, any>;
}

export interface ObservableTraceSpan {
  readonly id: string;
  readonly parentId?: string;
  readonly name: string;
  readonly kind: "capability" | "workflow" | "evidence" | "api" | "database" | "external";
  readonly status: "ok" | "warning" | "error";
  readonly startTime?: string;
  readonly endTime?: string;
  readonly attributes?: Record<string, any>;
}

export interface ObservabilitySnapshot {
  readonly logs: readonly ObservableLog[];
  readonly metrics: readonly ObservableMetric[];
  readonly traces: readonly ObservableTraceSpan[];
  readonly timestamp: string;
}

class ObservabilityService {
  private logs: ObservableLog[] = [];
  private metrics: ObservableMetric[] = [];
  private traces: ObservableTraceSpan[] = [];

  public log(level: ObservableLog["level"], message: string, attributes?: Record<string, any>): void {
    this.logs.push({
      id: randomUUID(),
      timestamp: getNow().toISOString(),
      level,
      message,
      attributes,
    });
  }

  public recordMetric(name: string, value: number, unit: string, attributes?: Record<string, any>): void {
    this.metrics.push({
      id: randomUUID(),
      timestamp: getNow().toISOString(),
      name,
      value,
      unit,
      attributes,
    });
  }

  public startTrace(name: string, kind: ObservableTraceSpan["kind"], attributes?: Record<string, any>): string {
    const spanId = randomUUID();
    this.traces.push({
      id: spanId,
      name,
      kind,
      status: "ok",
      startTime: getNow().toISOString(),
      attributes,
    });
    return spanId;
  }

  public endTrace(spanId: string, status: ObservableTraceSpan["status"] = "ok"): void {
    const span = this.traces.find(s => s.id === spanId);
    if (span) {
      span.endTime = getNow().toISOString();
      span.status = status;
    }
  }

  public getLogs(): readonly ObservableLog[] {
    return this.logs;
  }

  public getMetrics(): readonly ObservableMetric[] {
    return this.metrics;
  }

  public getTraces(): readonly ObservableTraceSpan[] {
    return this.traces;
  }

  public getSnapshot(): ObservabilitySnapshot {
    return {
      logs: [...this.logs],
      metrics: [...this.metrics],
      traces: [...this.traces],
      timestamp: getNow().toISOString(),
    };
  }
}

export const observabilityService = new ObservabilityService();

observabilityService.log("info", "Observability service initialized");
observabilityService.recordMetric("evidence.records", 127, "count");
observabilityService.recordMetric("capability.invocations", 42, "count");
observabilityService.startTrace("requirement-delivery-readiness", "capability");
observabilityService.log("warn", "High latency detected", { p95: 240 });
observabilityService.recordMetric("system.uptime", 99.98, "percent");
observabilityService.endTrace(observabilityService.getTraces()[0].id);