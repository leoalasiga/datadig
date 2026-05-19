import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

import { getDatabaseConfig, redactedDatabaseConfig } from "../src/db/config.js";
import { createDatabasePool, pingDatabase } from "../src/db/mysql.js";

loadEnvFile(".env.local");

const config = getDatabaseConfig();
const pool = createDatabasePool(config);

try {
  const result = await pingDatabase(pool);
  console.log(JSON.stringify({
    ok: result.ok === 1,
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
