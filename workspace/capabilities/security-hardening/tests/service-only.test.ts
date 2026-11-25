// @ts-nocheck
import assert from "node:assert/strict";
import test from "node:test";
import { securityHardeningService } from "../implementation/service.js";

test("security hardening reports missing secret in strict mode", () => {
  const previousStrict = process.env.EOS_STRICT_AUTH;
  const previousKey = process.env.EOS_API_KEY;

  process.env.EOS_STRICT_AUTH = "true";
  delete process.env.EOS_API_KEY;

  const summary = securityHardeningService.getConfigSummary();
  assert.equal(summary.secretSource, "missing");
  assert.equal(summary.strictMode, true);

  if (previousStrict === undefined) {
    delete process.env.EOS_STRICT_AUTH;
  } else {
    process.env.EOS_STRICT_AUTH = previousStrict;
  }
  if (previousKey === undefined) {
    delete process.env.EOS_API_KEY;
  } else {
    process.env.EOS_API_KEY = previousKey;
  }
});

test("security hardening returns development default key when not in strict mode", () => {
  const previousStrict = process.env.EOS_STRICT_AUTH;
  const previousKey = process.env.EOS_API_KEY;
  const previousNodeEnv = process.env.NODE_ENV;

  delete process.env.EOS_STRICT_AUTH;
  delete process.env.EOS_API_KEY;
  delete process.env.NODE_ENV;

  const summary = securityHardeningService.getConfigSummary();
  assert.equal(summary.secretSource, "development-default");
  assert.equal(summary.strictMode, false);

  const expectedKey = securityHardeningService.getExpectedApiKey();
  assert.equal(expectedKey, "eos-dev-key");

  if (previousStrict === undefined) {
    delete process.env.EOS_STRICT_AUTH;
  } else {
    process.env.EOS_STRICT_AUTH = previousStrict;
  }
  if (previousKey === undefined) {
    delete process.env.EOS_API_KEY;
  } else {
    process.env.EOS_API_KEY = previousKey;
  }
  if (previousNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = previousNodeEnv;
  }
});

test("security hardening rejects unauthorized requests without API key", () => {
  const request = new Request("http://localhost/api/test");
  const decision = securityHardeningService.authorize(request, "platform.read");
  assert.equal(decision.allowed, false);
  assert.equal(decision.status, 401);
});

test("security hardening rejects invalid API key", () => {
  const request = new Request("http://localhost/api/test", {
    headers: { "x-eos-api-key": "invalid-key" },
  });
  const decision = securityHardeningService.authorize(request, "platform.read");
  assert.equal(decision.allowed, false);
  assert.equal(decision.status, 401);
});

test("security hardening allows valid API key with correct scope", () => {
  const request = new Request("http://localhost/api/test", {
    headers: { "x-eos-api-key": "eos-dev-key" },
  });
  const decision = securityHardeningService.authorize(request, "platform.read");
  assert.equal(decision.allowed, true);
  assert.equal(decision.status, 200);
});

test("security hardening rejects request without required scope", () => {
  const previousScopes = process.env.EOS_API_KEY_SCOPES;
  process.env.EOS_API_KEY_SCOPES = "platform.read";

  const request = new Request("http://localhost/api/test", {
    headers: { "x-eos-api-key": "eos-dev-key" },
  });
  const decision = securityHardeningService.authorize(request, "observability.read");
  assert.equal(decision.allowed, false);
  assert.equal(decision.status, 403);

  if (previousScopes === undefined) {
    delete process.env.EOS_API_KEY_SCOPES;
  } else {
    process.env.EOS_API_KEY_SCOPES = previousScopes;
  }
});