const { createHmac } = require("node:crypto");
const { isIP } = require("node:net");

function signStorefrontProxyIdentity({ request, backendPath, secret, trustedClientIpHeader, now = Date.now() }) {
  const signingSecret = String(secret || "");
  const headerName = String(trustedClientIpHeader || "").trim().toLowerCase();
  if (Buffer.byteLength(signingSecret) < 32) {
    throw new Error("Storefront proxy signing is not configured.");
  }
  if (!/^[a-z0-9!#$%&'*+.^_`|~-]+$/.test(headerName)) {
    throw new Error("A trusted storefront client IP header is not configured.");
  }

  const clientIp = request.headers.get(headerName) || "";
  if (clientIp !== clientIp.trim() || clientIp.includes(",") || isIP(clientIp) === 0) {
    throw new Error("A trusted client IP could not be determined.");
  }

  const timestamp = String(Math.floor(now / 1000));
  const identity = {
    method: request.method.toUpperCase(),
    path: backendPath,
    timestamp,
    clientIp,
    idempotencyKey: request.headers.get("Idempotency-Key") || "",
  };
  const canonical = `${identity.method}\n${identity.path}\n${identity.timestamp}\n${identity.clientIp}\n${identity.idempotencyKey}`;
  const signature = createHmac("sha256", signingSecret).update(canonical).digest("hex");
  return {
    "X-Storefront-Client-IP": identity.clientIp,
    "X-Storefront-Client-Timestamp": identity.timestamp,
    "X-Storefront-Client-Signature": signature,
  };
}

module.exports = { signStorefrontProxyIdentity };
