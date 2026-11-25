# Task Package: Tenant Onboarding

## Package Identity
- **package_id**: task-onboarding
- **package_version**: 0.1.0
- **status**: DRAFT
- **created_at**: 2026-11-23T00:00:00Z
- **author**: eos-master-agent

## Canonical Work Reference
- **work_ref**: work-[canonical-uuid-placeholder]
- **work_version**: 1.0.0
- **tenant_id**: tenant-[placeholder]
- **workspace_id**: workspace-[placeholder]

> **Important**: `work_ref` is a reference to the canonical Work authority, not a new identity. All authorization, scope, and continuity remain bound to the Work.

## Execution Context
- **objective**: Complete onboarding workflow for new tenant
- **scope**:
  - Provision tenant workspace
  - Assign initial membership roles
  - Configure capability access
- **exclusions**:
  - No payment processing
  - No external system integration
- **preconditions**:
  - Tenant record exists
  - User identity is verified

## Authority Constraints
- **allowed_actors**: ["orchestrator", "hitl"]
- **max_risk_level**: medium
- **forbidden_actions**:
  - Cannot modify frozen core
  - Cannot create new primitives
  - Cannot escalate permissions beyond Work scope

## Acceptance Contract
- **criteria**:
  - Tenant workspace created successfully
  - Initial membership roles assigned
  - Capability access configured
  - Evidence recorded for all state changes
  - Work continuity preserved

## Evidence Requirements
- **evidence_registry**: governance-evidence
- **required_evidence**:
  - CommandInvocationRecord for each mutation
  - State transition log
  - Actor attribution trail

## Assurance Policy Reference
- **assurance_policy**: watchdog-shadow-policy-v1
- **verification_mode**: independent