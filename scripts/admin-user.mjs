// Usage: node scripts/admin-user.mjs <username> <password>
// Creates an admin user or resets an existing admin user's password (and bumps session_version).
import crypto from "node:crypto";
import fs from "node:fs";
import { createClient } from "@libsql/client";

const PBKDF2_ITERATIONS = 600_000;
const PBKDF2_KEYLEN = 32;
const PBKDF2_DIGEST = "sha256";

function loadEnvLocal() {
  if (!fs.existsSync(".env.local")) return;
  const raw = fs.readFileSync(".env.local", "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const username = (process.argv[2] ?? process.env.ADMIN_USERNAME ?? "").trim();
const password = process.argv[3] ?? process.env.ADMIN_PASSWORD ?? "";

if (!username || username.length < 3) {
  console.error("Usage: node scripts/admin-user.mjs <username> <password>");
  process.exit(1);
}
if (!password || password.length < 8) {
  console.error("Error: Password must be at least 8 characters long.");
  process.exit(1);
}

const url = process.env.DATABASE_URL ?? "file:./local.db";
const authToken = process.env.DATABASE_AUTH_TOKEN || undefined;

const salt = crypto.randomBytes(32).toString("hex");
const hash = crypto
  .pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, PBKDF2_KEYLEN, PBKDF2_DIGEST)
  .toString("hex");
const now = new Date().toISOString();

const client = createClient({ url, authToken });

try {
  const existing = await client.execute({
    sql: "SELECT id, session_version FROM admin_users WHERE username = ?",
    args: [username],
  });

  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    const nextVersion = Number(row.session_version ?? 1) + 1;
    await client.execute({
      sql: "UPDATE admin_users SET password_hash = ?, password_salt = ?, session_version = ?, updated_at = ? WHERE id = ?",
      args: [hash, salt, nextVersion, now, Number(row.id)],
    });
    console.log(`Updated password for admin "${username}" (session_version=${nextVersion}).`);
  } else {
    await client.execute({
      sql: "INSERT INTO admin_users (username, password_hash, password_salt, session_version, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
      args: [username, hash, salt, now, now],
    });
    console.log(`Created admin user "${username}".`);
  }
} finally {
  client.close();
}
