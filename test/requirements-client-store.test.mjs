import test from "node:test";
import assert from "node:assert/strict";

import {
  createStoredRequirement,
  getStoredRequirement,
  listStoredRequirements
} from "../src/domain/requirements/client-store.js";

test("createStoredRequirement persists a requirement in a storage adapter", () => {
  const storage = memoryStorage();

  const requirement = createStoredRequirement(storage, {
    workspaceId: "workspace-growth",
    title: "会员续费提醒自动化",
    businessScenario: "运营希望提前提醒即将到期的会员",
    targetUser: "运营负责人"
  });

  assert.equal(requirement.versions[0].data.title, "会员续费提醒自动化");
  assert.equal(requirement.workspaceId, "workspace-growth");
  assert.deepEqual(listStoredRequirements(storage).map((item) => item.id), [requirement.id]);
});

test("getStoredRequirement returns null for missing ids", () => {
  assert.equal(getStoredRequirement(memoryStorage(), "missing"), null);
});

test("listStoredRequirements returns newest created requirements first", () => {
  const storage = memoryStorage();

  const first = createStoredRequirement(storage, { title: "第一个需求" }, { now: "2026-05-15T01:00:00.000Z" });
  const second = createStoredRequirement(storage, { title: "第二个需求" }, { now: "2026-05-15T02:00:00.000Z" });

  assert.deepEqual(listStoredRequirements(storage).map((item) => item.id), [second.id, first.id]);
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
