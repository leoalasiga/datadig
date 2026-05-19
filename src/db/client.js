import { getDatabaseConfig } from "./config.js";
import { createDatabasePool } from "./mysql.js";

let pool;

export function getDatabasePool() {
  if (!pool) {
    pool = createDatabasePool(getDatabaseConfig());
  }

  return pool;
}
