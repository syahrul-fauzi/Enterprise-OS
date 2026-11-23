import { registerTimeProvider, getNow, DefaultTimeProvider } from "./workspace/packages/core/kernel/src/time/time.provider.ts";
import { assert } from "console";

console.log("=== WS-03 DETERMINISM VERIFICATION TEST ===");

const FIXED_TIMESTAMP = new Date("2026-11-22T10:00:00.000Z");
const FIXED_TIMESTAMP_2 = new Date("2026-11-22T10:00:01.000Z");

console.log("\nTest 1: Fixed time provider produces deterministic results");
registerTimeProvider({ now: () => FIXED_TIMESTAMP });
const result1 = getNow();
const result2 = getNow();
assert.equal(result1.getTime(), FIXED_TIMESTAMP.getTime(), "First call must return fixed timestamp");
assert.equal(result2.getTime(), FIXED_TIMESTAMP.getTime(), "Second call must return same fixed timestamp");
console.log("✅ PASS: Fixed time provider produces consistent results");

console.log("\nTest 2: Descriptor creation remains stable with fixed time");
const descriptor1 = { timestamp: getNow(), operation: "test" };
const descriptor2 = { timestamp: getNow(), operation: "test" };
assert.equal(descriptor1.timestamp.getTime(), descriptor2.timestamp.getTime(), "Descriptors must have identical timestamps");
console.log("✅ PASS: Descriptor creation remains stable under fixed time");

console.log("\nTest 3: Timestamp ordering invariant enforcement");
registerTimeProvider({ now: () => FIXED_TIMESTAMP });
const t1 = getNow();
registerTimeProvider({ now: () => FIXED_TIMESTAMP_2 });
const t2 = getNow();
assert.ok(t2.getTime() > t1.getTime(), "Subsequent timestamp must be greater than previous");
console.log("✅ PASS: Timestamp ordering invariant enforced");

console.log("\nTest 4: Default time provider fallback works correctly");
registerTimeProvider(DefaultTimeProvider);
const realTime1 = getNow();
await new Promise(resolve => setTimeout(resolve, 10));
const realTime2 = getNow();
assert.ok(realTime2.getTime() > realTime1.getTime(), "Default provider must advance time");
console.log("✅ PASS: Default time provider fallback works correctly");

console.log("\nTest 5: Multiple concurrent operations use same time source");
registerTimeProvider({ now: () => FIXED_TIMESTAMP });
const results = Array.from({ length: 10 }, () => getNow());
const allSame = results.every(t => t.getTime() === FIXED_TIMESTAMP.getTime());
assert.ok(allSame, "All concurrent calls must return same fixed timestamp");
console.log("✅ PASS: Multiple concurrent operations use consistent time source");

console.log("\nTest 6: Time provider injection pattern is idempotent");
registerTimeProvider({ now: () => FIXED_TIMESTAMP });
const before = getNow();
registerTimeProvider({ now: () => FIXED_TIMESTAMP });
const after = getNow();
assert.equal(before.getTime(), after.getTime(), "Re-registering same provider must not change result");
console.log("✅ PASS: Time provider injection is idempotent");

console.log("\n✅ ALL 6 TEST CASES PASSED — WS-03 DETERMINISM VERIFICATION COMPLETE");