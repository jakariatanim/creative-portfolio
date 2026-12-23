import { describe, it } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

const PBKDF2_ITERATIONS = 600_000;
const PBKDF2_KEYLEN = 32;
const PBKDF2_DIGEST = "sha256";

function hashPassword(password, salt = crypto.randomBytes(32).toString("hex")) {
  const hash = crypto
    .pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, PBKDF2_KEYLEN, PBKDF2_DIGEST)
    .toString("hex");
  return { hash, salt };
}

function verifyPassword(password, expectedHash, salt) {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signToken(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token, secret) {
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expected = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  if (Date.now() > parsed.exp * 1000) return null;
  return parsed;
}

describe("Auth cryptography", () => {
  it("hashes password with PBKDF2-SHA256 (>= 600,000 iterations) and unique salts", () => {
    const a = hashPassword("StrongPass!123");
    const b = hashPassword("StrongPass!123");
    assert.notEqual(a.salt, b.salt);
    assert.notEqual(a.hash, b.hash);
    assert.equal(verifyPassword("StrongPass!123", a.hash, a.salt), true);
    assert.equal(verifyPassword("WrongPass!123", a.hash, a.salt), false);
  });

  it("signs and verifies HMAC session token, rejecting tampered or expired tokens", () => {
    const secret = crypto.randomBytes(32).toString("hex");
    const valid = signToken(
      { uid: 1, sv: 2, exp: Math.floor(Date.now() / 1000) + 3600 },
      secret,
    );
    const decoded = verifyToken(valid, secret);
    assert.equal(decoded?.uid, 1);
    assert.equal(decoded?.sv, 2);

    const [encoded, sig] = valid.split(".");
    const tampered = `${encoded}.${sig.slice(0, -1)}${sig.endsWith("a") ? "b" : "a"}`;
    assert.equal(verifyToken(tampered, secret), null);

    const expired = signToken(
      { uid: 1, sv: 2, exp: Math.floor(Date.now() / 1000) - 10 },
      secret,
    );
    assert.equal(verifyToken(expired, secret), null);
  });
});

describe("Live Admin API 401 guard (when TEST_BASE_URL is set)", () => {
  const baseUrl = process.env.TEST_BASE_URL;
  const protectedGetRoutes = [
    "/api/admin/me",
    "/api/admin/settings",
    "/api/admin/hero",
    "/api/admin/sections",
    "/api/admin/nav-items",
    "/api/admin/social-links",
    "/api/admin/services",
    "/api/admin/categories",
    "/api/admin/projects",
    "/api/admin/skills",
    "/api/admin/process-steps",
    "/api/admin/education",
    "/api/admin/certifications",
    "/api/admin/client-logos",
    "/api/admin/testimonials",
    "/api/admin/faqs",
  ];

  it("returns 401 on every protected admin GET route without a session cookie", { skip: !baseUrl }, async () => {
    for (const route of protectedGetRoutes) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 401, `Expected 401 for ${route}, got ${res.status}`);
    }
  });

  it("rejects missing Origin on state-changing POST /api/admin/login with 403", { skip: !baseUrl }, async () => {
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "nobody", password: "wrong" }),
    });
    assert.equal(res.status, 403);
  });

  it("returns 401 for unauthenticated POST /api/admin/upload/sign with valid Origin", { skip: !baseUrl }, async () => {
    const res = await fetch(`${baseUrl}/api/admin/upload/sign`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: baseUrl,
      },
      body: JSON.stringify({ folder: "creative-portfolio/images", mimeType: "image/png", fileSize: 1000 }),
    });
    assert.equal(res.status, 401);
  });
});
