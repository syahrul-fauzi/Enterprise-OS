import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SessionRepositoryInMemory, resetSessionRepository } from "../../identity/implementation/repositories/session.inmemory.ts";

describe("SECURITY EDGE CASES", () => {
  it("Test 1: Access with invalid session ID should return undefined", async () => {
    await resetSessionRepository();
    
    const invalidSession = await SessionRepositoryInMemory.byId("invalid-session-999");
    assert.equal(invalidSession, undefined, "Invalid session should return undefined");
    console.log("✅ Test 1 passed: Invalid session ID correctly returns undefined");
  });

  it("Test 2: Access with empty session ID should return undefined", async () => {
    await resetSessionRepository();
    
    const emptySession = await SessionRepositoryInMemory.byId("");
    assert.equal(emptySession, undefined, "Empty session ID should return undefined");
    console.log("✅ Test 2 passed: Empty session ID correctly returns undefined");
  });

  it("Test 3: Revoked session should be detected as revoked", async () => {
    await resetSessionRepository();
    
    // Ambil session test yang ada
    const existingSession = await SessionRepositoryInMemory.byId("session-test-001");
    assert.ok(existingSession, "Test session should exist");
    
    // Cabut session
    await SessionRepositoryInMemory.revoke(existingSession.id);
    
    // Cek apakah session terdeteksi sebagai dicabut
    const isRevoked = await SessionRepositoryInMemory.isRevoked(existingSession.id);
    assert.equal(isRevoked, true, "Revoked session should be detected as revoked");
    
    // Coba akses session yang dicabut
    const revokedSession = await SessionRepositoryInMemory.byId(existingSession.id);
    assert.ok(revokedSession?.revokedAt, "Revoked session should have revokedAt timestamp");
    
    console.log("✅ Test 3 passed: Revoked session correctly detected");
  });

  it("Test 4: Non-revoked session should not be detected as revoked", async () => {
    await resetSessionRepository();
    
    const activeSession = await SessionRepositoryInMemory.byId("session-test-002");
    assert.ok(activeSession, "Active test session should exist");
    
    const isRevoked = await SessionRepositoryInMemory.isRevoked(activeSession.id);
    assert.equal(isRevoked, false, "Active session should not be detected as revoked");
    
    console.log("✅ Test 4 passed: Active session correctly not marked as revoked");
  });

  it("Test 5: Session repository reset restores initial state", async () => {
    // Ubah session
    const session1 = await SessionRepositoryInMemory.byId("session-test-001");
    await SessionRepositoryInMemory.revoke(session1.id);
    
    // Reset repository
    await resetSessionRepository();
    
    // Verifikasi session kembali ke kondisi awal
    const resetSession = await SessionRepositoryInMemory.byId("session-test-001");
    assert.ok(resetSession, "Session should exist after reset");
    assert.equal(resetSession.revokedAt, null, "Session should not be revoked after reset");
    
    console.log("✅ Test 5 passed: Session repository reset correctly restores initial state");
  });
});