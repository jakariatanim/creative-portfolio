// Usage:
//   node scripts/db-backup.mjs export backups/backup.json
//   node scripts/db-backup.mjs restore backups/backup.json
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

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

const TABLES = [
  "site_settings",
  "hero",
  "nav_items",
  "sections",
  "social_links",
  "services",
  "categories",
  "projects",
  "project_media",
  "project_metrics",
  "skills",
  "process_steps",
  "education",
  "certifications",
  "client_logos",
  "testimonials",
  "faqs",
  "messages",
];

const [cmd, filePath] = process.argv.slice(2);
if (!cmd || !filePath || !["export", "restore"].includes(cmd)) {
  console.error("Usage: node scripts/db-backup.mjs <export|restore> <file.json>");
  process.exit(1);
}

const url = process.env.DATABASE_URL ?? "file:./local.db";
const authToken = process.env.DATABASE_AUTH_TOKEN || undefined;
const client = createClient({ url, authToken });

try {
  if (cmd === "export") {
    const data = {};
    for (const table of TABLES) {
      const res = await client.execute(`SELECT * FROM ${table}`);
      data[table] = res.rows;
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(
      filePath,
      JSON.stringify({ exportedAt: new Date().toISOString(), tables: data }, null, 2) + "\n",
    );
    console.log(`Exported ${TABLES.length} tables to ${filePath}`);
  } else {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const tables = parsed.tables ?? {};
    // Clear in reverse dependency order
    for (const table of [...TABLES].reverse()) {
      await client.execute(`DELETE FROM ${table}`);
    }
    for (const table of TABLES) {
      const rows = tables[table] ?? [];
      for (const row of rows) {
        const cols = Object.keys(row);
        if (cols.length === 0) continue;
        const placeholders = cols.map(() => "?").join(", ");
        const sql = `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${placeholders})`;
        await client.execute({ sql, args: cols.map((c) => row[c]) });
      }
    }
    console.log(`Restored ${TABLES.length} tables from ${filePath}`);
  }
} finally {
  client.close();
}
