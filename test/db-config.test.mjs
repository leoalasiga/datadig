import test from "node:test";
import assert from "node:assert/strict";

import { parseDatabaseUrl } from "../src/db/config.js";

test("parseDatabaseUrl parses mysql connection settings", () => {
  const config = parseDatabaseUrl("mysql://root:password@127.0.0.1:3307/datadig");

  assert.equal(config.host, "127.0.0.1");
  assert.equal(config.port, 3307);
  assert.equal(config.database, "datadig");
  assert.equal(config.user, "root");
  assert.equal(config.password, "password");
});

test("parseDatabaseUrl rejects non-mysql URLs", () => {
  assert.throws(
    () => parseDatabaseUrl("postgres://root:password@127.0.0.1:5432/datadig"),
    /DATABASE_URL must use mysql/
  );
});
