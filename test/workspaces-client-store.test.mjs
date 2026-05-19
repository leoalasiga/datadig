import test from "node:test";
import assert from "node:assert/strict";

import {
  createStoredWorkspace,
  getStoredWorkspace,
  listStoredWorkspaces
} from "../src/domain/workspaces/client-store.js";

test("createStoredWorkspace persists a project workspace", () => {
  const storage = memoryStorage();

  const workspace = createStoredWorkspace(storage, {
    name: "会员增长项目",
    owner: "产品负责人",
    goal: "提升会员续费率"
  }, {
    now: "2026-05-15T10:00:00.000Z"
  });

  assert.equal(workspace.name, "会员增长项目");
  assert.equal(workspace.owner, "产品负责人");
  assert.deepEqual(listStoredWorkspaces(storage).map((item) => item.id), [workspace.id]);
});

test("getStoredWorkspace returns null for missing workspace ids", () => {
  assert.equal(getStoredWorkspace(memoryStorage(), "missing"), null);
});

test("listStoredWorkspaces returns newest workspaces first", () => {
  const storage = memoryStorage();

  const first = createStoredWorkspace(storage, { name: "第一个项目" }, { now: "2026-05-15T01:00:00.000Z" });
  const second = createStoredWorkspace(storage, { name: "第二个项目" }, { now: "2026-05-15T02:00:00.000Z" });

  assert.deepEqual(listStoredWorkspaces(storage).map((item) => item.id), [second.id, first.id]);
});

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    }
  };
}
