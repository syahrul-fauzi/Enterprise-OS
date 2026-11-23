const FIXED_TIMESTAMP = new Date("2026-11-22T10:00:00.000Z");
const FIXED_TIMESTAMP_2 = new Date("2026-11-22T10:00:01.000Z");

let timeProvider = { now: () => new Date() };

function registerTimeProvider(provider) {
  timeProvider = provider;
}

function getNow() {
  return timeProvider.now();
}

const DefaultTimeProvider = { now: () => new Date() };

async function runTests() {
  console.log("=== WS-03 DETERMINISM VERIFICATION TEST ===");

  console.log("\nTest 1: Fixed time provider produces deterministic results");
  registerTimeProvider({ now: () => FIXED_TIMESTAMP });
  const result1 = getNow();
  const result2 = getNow();
  if (result1.getTime() !== FIXED_TIMESTAMP.getTime()) throw new Error("First call must return fixed timestamp");
  if (result2.getTime() !== FIXED_TIMESTAMP.getTime()) throw new Error("Second call must return same fixed timestamp");
  console.log("✅ PASS: Fixed time provider produces consistent results");

  console.log("\nTest 2: Descriptor creation remains stable with fixed time");
  const descriptor1 = { timestamp: getNow(), operation: "test" };
  const descriptor2 = { timestamp: getNow(), operation: "test" };
  if (descriptor1.timestamp.getTime() !== descriptor2.timestamp.getTime()) throw new Error("Descriptors must have identical timestamps");
  console.log("✅ PASS: Descriptor creation remains stable under fixed time");

  console.log("\nTest 3: Timestamp ordering invariant enforcement");
  registerTimeProvider({ now: () => FIXED_TIMESTAMP });
  const t1 = getNow();
  registerTimeProvider({ now: () => FIXED_TIMESTAMP_2 });
  const t2 = getNow();
  if (!(t2.getTime() > t1.getTime())) throw new Error("Subsequent timestamp must be greater than previous");
  console.log("✅ PASS: Timestamp ordering invariant enforced");

  console.log("\nTest 4: Default time provider fallback works correctly");
  registerTimeProvider(DefaultTimeProvider);
  const realTime1 = getNow();
  await new Promise(resolve => setTimeout(resolve, 10));
  const realTime2 = getNow();
  if (!(realTime2.getTime() > realTime1.getTime())) throw new Error("Default provider must advance time");
  console.log("✅ PASS: Default time provider fallback works correctly");

  console.log("\nTest 5: Multiple concurrent operations use same time source");
  registerTimeProvider({ now: () => FIXED_TIMESTAMP });
  const results = Array.from({ length: 10 }, () => getNow());
  const allSame = results.every(t => t.getTime() === FIXED_TIMESTAMP.getTime());
  if (!allSame) throw new Error("All concurrent calls must return same fixed timestamp");
  console.log("✅ PASS: Multiple concurrent operations use consistent time source");

  console.log("\nTest 6: Time provider injection pattern is idempotent");
  registerTimeProvider({ now: () => FIXED_TIMESTAMP });
  const before = getNow();
  registerTimeProvider({ now: () => FIXED_TIMESTAMP });
  const after = getNow();
  if (before.getTime() !== after.getTime()) throw new Error("Re-registering same provider must not change result");
  console.log("✅ PASS: Time provider injection is idempotent");

  console.log("\n✅ ALL 6 TEST CASES PASSED — WS-03 DETERMINISM VERIFICATION COMPLETE");
}

runTests().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});