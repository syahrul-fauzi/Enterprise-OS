import { describe, it, assert, beforeEach } from "vitest";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { createDevAuthenticatedSession } from "../../../packages/core/kernel/src/session/workspace-session.js";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";
const uuidv4 = () => Math.random().toString(36).substring(2, 15);

describe("LH-CASE-001: LawyersHub Case Creation End-to-End", () => {
  beforeEach(async () => {
    const capabilityCommands = (capabilityRegistry as any).capabilityCommands;
    if (capabilityCommands) {
      capabilityCommands.clear();
    }
    
    const { registerWorkCoreCapability } = await import("../../work-core/implementation/commands/work.commands.js");
    await registerWorkCoreCapability();
    
    const { registerLegalCaseCapability } = await import("../implementation/commands/case.commands.js");
    await registerLegalCaseCapability();
  });

  it("should create a legal case with core Work integration (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const input = {
      title: "Test Case",
      description: "Test legal case creation",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-001",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const result = await capabilityRegistry.execute("legal-case", "create-case", input, session);
    
    assert.ok(result, "Case creation should return a result");
    assert.ok(result.id, "Result should contain caseId");
    assert.ok(result.workId, "Result should contain workId");
    assert.equal(result.title, input.title, "Case title should match input");
    assert.equal(result.description, input.description, "Case description should match input");
    assert.equal(result.status, "open", "Case should be in open status");
    assert.ok(result.createdAt, "Case should have createdAt timestamp");
    assert.ok(result.updatedAt, "Case should have updatedAt timestamp");
    
    console.log("✅ Test 1 PASSED: Case created successfully with work integration");
    console.log("   Case ID:", result.id);
    console.log("   Work ID:", result.workId);
  });

  it("should retrieve a legal case by ID (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Retrieve Test Case",
      description: "Test case retrieval",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-002",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    
    assert.ok(createResult.id, "Case creation should return caseId");
    
    const retrieveResult = await capabilityRegistry.execute("legal-case", "case.getById", { 
      caseId: createResult.id, 
      sessionId: session.sessionId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId
    }, session);
    
    assert.ok(retrieveResult, "Retrieve should return a result");
    assert.equal(retrieveResult.id, createResult.id, "Retrieved case ID should match created case ID");
    assert.equal(retrieveResult.title, createInput.title, "Retrieved case title should match created case title");
    
    console.log("✅ Test 2 PASSED: Case retrieved successfully by ID");
    console.log("   Retrieved Case ID:", retrieveResult.id);
  });

  it("should submit a legal case for review (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Submit Test Case",
      description: "Test case submission",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-003",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read", "legal-case.submit"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update", "submit"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    
    assert.ok(createResult.id, "Case creation should return caseId");
    
    const submitResult = await capabilityRegistry.execute("legal-case", "legal-case.submit", { caseId: createResult.id, sessionId: session.sessionId }, session);
    
    assert.ok(submitResult, "Submit should return a result");
    assert.equal(submitResult.status, "submitted", "Case status should be submitted after submission");
    
    console.log("✅ Test 3 PASSED: Case submitted successfully for review");
    console.log("   Submitted Case ID:", submitResult.id);
    console.log("   New Status:", submitResult.status);
  });

  it("should review a legal case (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Review Test Case",
      description: "Test case review",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-004",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update", "submit", "review"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    await capabilityRegistry.execute("legal-case", "legal-case.submit", { caseId: createResult.id, sessionId: session.sessionId }, session);
    
    const reviewResult = await capabilityRegistry.execute("legal-case", "legal-case.review", { caseId: createResult.id, sessionId: session.sessionId, reviewNotes: "Test review notes" }, session);
    
    assert.ok(reviewResult, "Review should return a result");
    assert.equal(reviewResult.status, "reviewed", "Case status should be reviewed after review");
    
    console.log("✅ Test 4 PASSED: Case reviewed successfully");
    console.log("   Reviewed Case ID:", reviewResult.id);
    console.log("   New Status:", reviewResult.status);
  });

  it("should approve a legal case (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Approve Test Case",
      description: "Test case approval",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-005",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update", "submit", "review", "approve"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    await capabilityRegistry.execute("legal-case", "legal-case.submit", { caseId: createResult.id, sessionId: session.sessionId }, session);
    await capabilityRegistry.execute("legal-case", "legal-case.review", { caseId: createResult.id, sessionId: session.sessionId, reviewNotes: "Test review notes" }, session);
    
    const approveResult = await capabilityRegistry.execute("legal-case", "legal-case.approve", { caseId: createResult.id, sessionId: session.sessionId, approvalNotes: "Test approval notes" }, session);
    
    assert.ok(approveResult, "Approve should return a result");
    assert.equal(approveResult.status, "approved", "Case status should be approved after approval");
    
    console.log("✅ Test 5 PASSED: Case approved successfully");
    console.log("   Approved Case ID:", approveResult.id);
    console.log("   New Status:", approveResult.status);
  });

  it("should close a legal case (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Close Test Case",
      description: "Test case closure",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-006",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read", "legal-case.submit", "legal-case.review", "legal-case.approve", "legal-case.close"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update", "submit", "review", "approve", "close"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    await capabilityRegistry.execute("legal-case", "legal-case.submit", { caseId: createResult.id, sessionId: session.sessionId }, session);
    await capabilityRegistry.execute("legal-case", "legal-case.review", { caseId: createResult.id, sessionId: session.sessionId, reviewNotes: "Test review notes" }, session);
    await capabilityRegistry.execute("legal-case", "legal-case.approve", { caseId: createResult.id, sessionId: session.sessionId, approvalNotes: "Test approval notes" }, session);
    
    const closeResult = await capabilityRegistry.execute("legal-case", "legal-case.close", { caseId: createResult.id, sessionId: session.sessionId, closureReason: "Test closure reason" }, session);
    
    assert.ok(closeResult, "Close should return a result");
    assert.equal(closeResult.status, "closed", "Case status should be closed after closure");
    
    console.log("✅ Test 6 PASSED: Case closed successfully");
    console.log("   Closed Case ID:", closeResult.id);
    console.log("   New Status:", closeResult.status);
  });

  it("should add evidence to a legal case (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.add-evidence", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Evidence Test Case",
      description: "Test case evidence addition",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-007",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read", "legal-case.add-evidence"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update", "add-evidence"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    
    const evidenceResult = await capabilityRegistry.execute("legal-case", "add-case-evidence", {
      caseId: createResult.id,
      sessionId: session.sessionId,
      evidence: {
        name: "Test Evidence",
        description: "Test evidence description",
        type: "document",
        data: "Test evidence data"
      },
      timelineEntry: {
        text: "Added test evidence"
      }
    }, session);
    
    assert.ok(evidenceResult, "Add evidence should return a result");
    assert.equal(evidenceResult.success, true, "Add evidence should return success");
    assert.equal(evidenceResult.caseId, createResult.id, "Returned caseId should match created case ID");
    
    console.log("✅ Test 7 PASSED: Evidence added to case successfully");
    console.log("   Case ID:", evidenceResult.caseId);
  });

  it("should assign lawyer to a legal case (LAYER 5 Capability test)", async () => {
    const session = createDevAuthenticatedSession(["legal-case.create", "legal-case.read", "legal-case.assign-lawyer", "work-core.claim-authority"]);
    
    await SessionRepositoryInMemory.create({
      id: session.sessionId,
      userId: session.actorId,
      actorId: session.actorId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      productId: session.productId,
      actorLabel: session.actorLabel,
      isAgent: false,
      issuedAt: new Date(session.issuedAt),
      expiresAt: new Date(session.expiresAt),
      revokedAt: null,
      createdAt: new Date(session.issuedAt),
      updatedAt: new Date(session.issuedAt),
    });
    
    const createInput = {
      title: "Assignment Test Case",
      description: "Test case lawyer assignment",
      sessionId: session.sessionId,
      linkedIntentId: "intent-test-008",
      initialActorMetadata: {
        actorId: session.actorId,
        actorType: "human",
        role: "test-role",
        displayName: "Test User",
        trustLevel: "verified"
      },
      initialCapabilities: ["legal-case.create", "legal-case.read", "legal-case.assign-lawyer"],
      initialAuthorization: {
        allowedActions: ["create", "read", "update", "assign-lawyer"]
      },
      caseContext: {
        tenantId: session.tenantId,
        jurisdiction: "ID",
        requestCategory: "test",
        relatedWorkIds: []
      },
      initialRiskAssessment: {
        level: "low",
        rationale: "Test case risk assessment",
        assessedBy: session.actorId,
        assessedAt: new Date().toISOString()
      }
    };
    
    const createResult = await capabilityRegistry.execute("legal-case", "create-case", createInput, session);
    
    const assignResult = await capabilityRegistry.execute("legal-case", "assign-lawyer-to-case", {
      caseId: createResult.id,
      sessionId: session.sessionId,
      lawyerId: "lawyer-test-001"
    }, session);
    
    assert.ok(assignResult, "Assign lawyer should return a result");
    assert.equal(assignResult.lawyerId, "lawyer-test-001", "Assigned lawyer ID should match input");
    
    console.log("✅ Test 8 PASSED: Lawyer assigned to case successfully");
    console.log("   Assigned Lawyer ID:", assignResult.lawyerId);
  });
});