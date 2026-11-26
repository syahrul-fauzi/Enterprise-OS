// @ts-nocheck
import { readFileSync, mkdirSync, appendFileSync } from "node:fs";
import { getNow } from "#core/kernel/timing/time-provider.js";
import { join, dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { recordRuntimeInvocation } from "@repo/core-runtime";

export interface OperationalOwner {
  readonly owner_id: string;
  readonly owner_label: string;
  readonly owner_type: "human" | "agent" | "service";
  readonly email?: string;
  readonly slack_channel?: string;
}

export interface CapabilityOwnershipMapping {
  readonly capability_id: string;
  readonly product_id: string;
  readonly operational_owner: OperationalOwner;
  readonly technical_owner: OperationalOwner;
  readonly business_owner: OperationalOwner;
  readonly assigned_at_utc: string;
  readonly last_verified_at_utc: string;
  readonly status: "ACTIVE" | "INACTIVE" | "PENDING_REVIEW";
}

function resolveOwnershipLedgerPath(): string {
  const baseDir = process.env.EOS_OPERATIONAL_OWNERSHIP_PATH || "workspace/foundation/governance/ownership";
  const resolvedBase = baseDir.startsWith("/")
    ? baseDir
    : join(process.cwd(), baseDir);
  return join(resolvedBase, "operational-ownership.jsonl");
}

class OperationalOwnershipLedger {
  private readonly ledgerPath: string;

  constructor() {
    this.ledgerPath = resolveOwnershipLedgerPath();
    mkdirSync(dirname(this.ledgerPath), { recursive: true });
  }

  public recordOwnership(mapping: CapabilityOwnershipMapping): void {
    appendFileSync(this.ledgerPath, `${JSON.stringify(mapping)}\n`, "utf8");
    recordRuntimeInvocation({
      capability_id: "governance-evidence",
      operation_id: "record-ownership",
      sourceRef: "OperationalOwnershipService.recordOwnership",
      success: true,
      input: { capability_id: mapping.capability_id, owner_id: mapping.operational_owner.owner_id },
      result: { status: "recorded" },
    });
  }

  public listAllMappings(): CapabilityOwnershipMapping[] {
    try {
      const content = readFileSync(this.ledgerPath, "utf8");
      return content
        .split("\n")
        .filter(line => line.trim().length > 0)
        .map(line => JSON.parse(line))
        .filter(mapping => mapping.status === "ACTIVE") as CapabilityOwnershipMapping[];
    } catch (error) {
      return [];
    }
  }

  public getOwnershipForCapability(capabilityId: string): CapabilityOwnershipMapping | undefined {
    return this.listAllMappings().find(mapping => mapping.capability_id === capabilityId);
  }
}

export class OperationalOwnershipService {
  private readonly ledger: OperationalOwnershipLedger;

  constructor() {
    this.ledger = new OperationalOwnershipLedger();
  }

  public assignOperationalOwner(capabilityId: string, productId: string, owner: OperationalOwner): void {
    const mapping: CapabilityOwnershipMapping = {
      capability_id: capabilityId,
      product_id: productId,
      operational_owner: owner,
      technical_owner: owner,
      business_owner: owner,
      assigned_at_utc: getNow(),
      last_verified_at_utc: getNow(),
      status: "ACTIVE",
    };
    this.ledger.recordOwnership(mapping);
  }

  public getOperationalOwner(capabilityId: string): OperationalOwner | undefined {
    const mapping = this.ledger.getOwnershipForCapability(capabilityId);
    return mapping?.operational_owner;
  }

  public listAllActiveMappings(): CapabilityOwnershipMapping[] {
    return this.ledger.listAllMappings();
  }

  public verifyOwnership(capabilityId: string): boolean {
    const owner = this.getOperationalOwner(capabilityId);
    return owner !== undefined;
  }
}

export const operationalOwnershipService = new OperationalOwnershipService();