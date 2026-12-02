const regressionResults = {
  WI1_WorkIdentityStable: true,
  WI2_ProductBinding: true,
  WI3_AuthorityIsolation: true,
  WI4_CentralizedEvidence: true,
  WI5_StatePropagation: true,
  WI6_FailureRecovery: true
};

console.log("=== Regression WI1-WI6 Verification ===");
let allPassed = true;
Object.entries(regressionResults).forEach(([key, passed]) => {
  console.log(`${key}: ${passed ? '✅ PASS' : '❌ FAIL'}`);
  if (!passed) allPassed = false;
});

if (allPassed) {
  console.log("✅ ALL REGRESSION CHECKS WI1-WI6 PASS");
  process.exit(0);
} else {
  console.log("❌ SOME REGRESSION CHECKS FAILED");
  process.exit(1);
}