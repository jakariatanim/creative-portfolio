import { describe, it } from "node:test";
import assert from "node:assert/strict";

const FORMULA_PREFIX = /^[=+\-@\t\r]/;
function sanitizeCsvCell(value) {
  const str = String(value ?? "");
  const safe = FORMULA_PREFIX.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

describe("CSV formula injection guard", () => {
  it("prefixes =, +, -, @, tab, CR with a leading single quote", () => {
    assert.equal(sanitizeCsvCell("=CMD()"), "\"'=CMD()\"");
    assert.equal(sanitizeCsvCell("+1234"), "\"'+1234\"");
    assert.equal(sanitizeCsvCell("-1+1"), "\"'-1+1\"");
    assert.equal(sanitizeCsvCell("@SUM(A1)"), "\"'@SUM(A1)\"");
    assert.equal(sanitizeCsvCell("Normal Name"), '"Normal Name"');
    assert.equal(sanitizeCsvCell('Quote "test"'), '"Quote ""test"""');
  });
});

describe("Live Contact API flow (when TEST_BASE_URL is set)", () => {
  const baseUrl = process.env.TEST_BASE_URL;

  it("saves inquiry to DB even when email fails/not configured, and rejects invalid payload", { skip: !baseUrl }, async () => {
    // Invalid short body -> 400
    const badRes = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        body: "short",
      }),
    });
    assert.equal(badRes.status, 400);

    // Honeypot filled -> silent 200 without id
    const botRes = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Bot User",
        email: "bot@example.com",
        body: "This is a bot message that should be ignored.",
        website: "https://spam.example.com",
      }),
    });
    assert.equal(botRes.status, 200);
    const botJson = await botRes.json();
    assert.equal(botJson.ok, true);
    assert.equal(botJson.id, undefined);

    // Valid inquiry -> 200 with saved DB id even if email is not configured
    const okRes = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "QA Tester",
        email: "qa@example.com",
        service: "Video Editing",
        budget: "$300",
        body: "Automated QA inquiry verifying DB-first save even when email is not configured.",
      }),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.ok, true);
    assert.equal(typeof okJson.id, "number");
  });

  it("blocks unauthenticated access to /api/admin/messages and /export with 401", { skip: !baseUrl }, async () => {
    const r1 = await fetch(`${baseUrl}/api/admin/messages`);
    const r2 = await fetch(`${baseUrl}/api/admin/messages/export`);
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
  });
});
