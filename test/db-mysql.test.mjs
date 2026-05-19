import test from "node:test";
import assert from "node:assert/strict";

import { createDatabasePool, pingDatabase } from "../src/db/mysql.js";

test("createDatabasePool creates a mysql pool from config", () => {
  const calls = [];
  const mysql = {
    createPool(config) {
      calls.push(config);
      return { config };
    }
  };

  const pool = createDatabasePool({
    host: "127.0.0.1",
    port: 3307,
    database: "datadig",
    user: "root",
    password: "password"
  }, mysql);

  assert.equal(pool.config.host, "127.0.0.1");
  assert.equal(pool.config.port, 3307);
  assert.equal(pool.config.database, "datadig");
  assert.equal(calls[0].waitForConnections, true);
});

test("pingDatabase runs a lightweight database query", async () => {
  const queries = [];
  const pool = {
    async query(sql) {
      queries.push(sql);
      return [[{ ok: 1 }]];
    },
    async end() {}
  };

  const result = await pingDatabase(pool);

  assert.deepEqual(result, { ok: 1 });
  assert.deepEqual(queries, ["SELECT 1 AS ok"]);
});
