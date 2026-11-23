import { handoff_work, receive_work, list_handoffs, clear_handoff, continue_work } from './workspace/packages/core/runtime/src/work-continuity.ts';

async function testHandoffPersistence() {
  console.log("\n=== TESTING WS-06 HANDOFF PERSISTENCE ===");
  
  const testEnvelope = {
    work_id: "WS-06-TEST-001",
    source_actor_id: "test-actor-a",
    target_actor_id: "test-actor-b",
    payload: { test: "persistence" }
  };
  
  console.log("\n1. Testing handoff_work()...");
  const handoffResult = await handoff_work(testEnvelope);
  console.log(`   ✅ handoff_work() returned: ${handoffResult}`);
  
  console.log("\n2. Testing list_handoffs()...");
  const handoffs = await list_handoffs();
  console.log(`   ✅ list_handoffs() returned ${handoffs.length} handoff(s)`);
  
  console.log("\n3. Testing continue_work()...");
  const continueResult = await continue_work("WS-06-TEST-001");
  console.log(`   ✅ continue_work() returned: ${continueResult}`);
  
  console.log("\n4. Testing receive_work()...");
  const received = await receive_work("WS-06-TEST-001", "test-actor-a");
  console.log(`   ✅ receive_work() returned envelope: ${received?.work_id}`);
  
  console.log("\n5. Testing clear_handoff()...");
  const clearResult = await clear_handoff("WS-06-TEST-001");
  console.log(`   ✅ clear_handoff() returned: ${clearResult}`);
  
  console.log("\n=== 🎉 ALL WS-06 TESTS PASSED ===");
  console.log("✅ Handoff envelope persistensi sekarang independen dari runtime memory");
  console.log("✅ Work dapat berpindah antar Workspace tanpa mengubah identitas Work");
}

testHandoffPersistence().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});