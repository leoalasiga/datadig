import test from "node:test";
import assert from "node:assert/strict";

import {
  createRequirementRecord,
  getRequirementRecord,
  listRequirementsByWorkspace
} from "../src/db/requirements-repository.js";

test("createRequirementRecord inserts a workspace-scoped requirement document", async () => {
  const pool = fakePool();

  const requirement = await createRequirementRecord(pool, {
    title: "会员续费提醒",
    businessScenario: "运营手工筛选到期会员"
  }, {
    id: "requirement-renewal",
    workspaceId: "workspace-growth",
    actor: "pm",
    now: "2026-05-18T10:30:00.000Z"
  });

  assert.equal(requirement.id, "requirement-renewal");
  assert.equal(requirement.workspaceId, "workspace-growth");
  assert.equal(requirement.versions[0].data.title, "会员续费提醒");
  assert.equal(pool.executed[0].params.workspaceId, "workspace-growth");
  assert.ok(pool.executed[0].params.createdAt instanceof Date);
  assert.equal(JSON.parse(pool.executed[0].params.document).currentVersionId, "requirement-renewal-v1");
});

test("listRequirementsByWorkspace returns stored requirement documents", async () => {
  const pool = fakePool([
    {
      document: JSON.stringify({
        id: "requirement-renewal",
        workspaceId: "workspace-growth",
        state: "INTAKE",
        versions: [{ data: { title: "会员续费提醒" } }]
      })
    }
  ]);

  const requirements = await listRequirementsByWorkspace(pool, "workspace-growth");

  assert.deepEqual(requirements.map((item) => item.id), ["requirement-renewal"]);
  assert.equal(pool.executed[0].params.workspaceId, "workspace-growth");
});

test("getRequirementRecord returns null for missing records", async () => {
  const pool = fakePool([]);

  assert.equal(await getRequirementRecord(pool, "missing"), null);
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
