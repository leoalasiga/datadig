import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";

import { getDatabaseConfig, redactedDatabaseConfig } from "../src/db/config.js";
import { createDatabasePool } from "../src/db/mysql.js";

loadEnvFile(".env.local");

const config = getDatabaseConfig();
const pool = createDatabasePool({
  ...config,
  multipleStatements: true
});

try {
  const migrationDir = resolve("db/migrations");
  const files = readdirSync(migrationDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = readFileSync(join(migrationDir, file), "utf8");
    await pool.query(sql);
    console.log(`applied ${file}`);
  }

  console.log(JSON.stringify({
    ok: true,
    database: redactedDatabaseConfig(config)
  }, null, 2));
} finally {
  await pool.end();
}

function loadEnvFile(filename) {
  const filePath = resolve(filename);
  if (!existsSync(filePath)) return;

  const raw = readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const index = trimmed.indexOf("=");
    if (index === -1) continue;

    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}
