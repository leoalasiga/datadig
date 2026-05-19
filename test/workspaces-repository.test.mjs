import test from "node:test";
import assert from "node:assert/strict";

import {
  createWorkspace,
  getWorkspace,
  listWorkspaces
} from "../src/db/workspaces-repository.js";

test("createWorkspace inserts a project workspace", async () => {
  const pool = fakePool();

  const workspace = await createWorkspace(pool, {
    name: "会员增长项目",
    owner: "产品负责人",
    goal: "提升会员续费率"
  }, {
    id: "workspace-growth",
    now: "2026-05-18T10:00:00.000Z"
  });

  assert.equal(workspace.id, "workspace-growth");
  assert.equal(workspace.name, "会员增长项目");
  assert.equal(workspace.createdAt, "2026-05-18T10:00:00.000Z");
  assert.equal(pool.executed[0].params.name, "会员增长项目");
  assert.ok(pool.executed[0].params.createdAt instanceof Date);
});

test("listWorkspaces returns normalized workspace rows", async () => {
  const pool = fakePool([
    {
      id: "workspace-growth",
      name: "会员增长项目",
      owner: "产品负责人",
      goal: "提升会员续费率",
      created_at: new Date("2026-05-18T10:00:00.000Z")
    }
  ]);

  const workspaces = await listWorkspaces(pool);

  assert.deepEqual(workspaces, [
    {
      id: "workspace-growth",
      name: "会员增长项目",
      owner: "产品负责人",
      goal: "提升会员续费率",
      createdAt: "2026-05-18T10:00:00.000Z"
    }
  ]);
});

test("getWorkspace returns null for missing records", async () => {
  const pool = fakePool([]);

  assert.equal(await getWorkspace(pool, "missing"), null);
});

function fakePool(rows = []) {
  return {
    executed: [],
    async execute(sql, params = {}) {
      this.executed.push({ sql, params });
      return [rows];
    }
  };
}
