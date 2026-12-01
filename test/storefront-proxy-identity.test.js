const assert = require("node:assert/strict");
const { test } = require("node:test");
const { signStorefrontProxyIdentity } = require("../lib/storefront-proxy-identity");

function requestWithHeaders(entries, method = "POST") {
  const headers = new Headers(entries);
  return { headers, method };
}

test("signs only the explicitly configured single-IP edge header", () => {
  const request = requestWithHeaders([
    ["x-platform-client-ip", "198.51.100.24"],
    ["x-forwarded-for", "203.0.113.99"],
    ["idempotency-key", "request-key-123456"],
  ]);
  const signed = signStorefrontProxyIdentity({
    request,
    backendPath: "/api/storefront/order-requests",
    secret: "test-secret-with-at-least-32-bytes-long",
    trustedClientIpHeader: "X-Platform-Client-IP",
    now: 1_800_000_000_000,
  });
  assert.equal(signed["X-Storefront-Client-IP"], "198.51.100.24");
  assert.equal(signed["X-Storefront-Client-Timestamp"], "1800000000");
  assert.match(signed["X-Storefront-Client-Signature"], /^[a-f0-9]{64}$/);
});

test("fails closed without explicit trust configuration or signing secret", () => {
  const request = requestWithHeaders([["x-forwarded-for", "198.51.100.24"]]);
  assert.throws(() => signStorefrontProxyIdentity({
    request,
    backendPath: "/api/storefront/order-requests",
    secret: "test-secret-with-at-least-32-bytes-long",
  }), /trusted storefront client IP header/);
  assert.throws(() => signStorefrontProxyIdentity({
    request,
    backendPath: "/api/storefront/order-requests",
    trustedClientIpHeader: "x-forwarded-for",
  }), /signing is not configured/);
});

test("rejects spoofable forwarding chains and malformed client IP values", () => {
  for (const value of ["198.51.100.24, 203.0.113.9", "not-an-ip", " 198.51.100.24"]) {
    const request = {
      method: "POST",
      headers: { get: (name) => name === "x-platform-client-ip" ? value : null },
    };
    assert.throws(() => signStorefrontProxyIdentity({
      request,
      backendPath: "/api/storefront/order-requests",
      secret: "test-secret-with-at-least-32-bytes-long",
      trustedClientIpHeader: "x-platform-client-ip",
    }), /trusted client IP/);
  }
});
