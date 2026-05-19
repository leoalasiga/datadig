import test from "node:test";
import assert from "node:assert/strict";

import { createTaskPackFromPrdArtifact } from "../src/domain/requirements/task-pack.js";
import {
  createOrUpdateTaskPackArtifact,
  getTaskPackArtifact
} from "../src/db/task-pack-artifacts-repository.js";

test("createTaskPackFromPrdArtifact turns a ready PRD into executable task cards", () => {
  const taskPack = createTaskPackFromPrdArtifact({
    requirementId: "requirement-renewal",
    prd: {
      id: "prd-renewal",
      data: {
        idea: "会员续费提醒",
        targetUser: "会员运营负责人",
        acceptanceCriteria: "- 提前 7 天提醒\n- 触达率达到 95%",
        codingAgentReadiness: "需要包含页面、接口、数据字段和验证命令。"
      },
      markdown: "# 会员续费提醒\n\n## 验收标准\n\n- 提前 7 天提醒"
    },
    report: {
      score: 96,
      ready: true
    }
  }, {
    id: "task-pack-renewal",
    now: "2026-05-18T12:00:00.000Z"
  });

  assert.equal(taskPack.id, "task-pack-renewal");
  assert.equal(taskPack.requirementId, "requirement-renewal");
  assert.equal(taskPack.sourcePrdId, "prd-renewal");
  assert.equal(taskPack.status, "READY");
  assert.ok(taskPack.tasks.length >= 3);
  assert.ok(taskPack.tasks.every((task) => task.acceptance.length > 0));
  assert.deepEqual(taskPack.verification.commands, ["npm test", "npm run build"]);
});

test("createOrUpdateTaskPackArtifact persists task pack documents by requirement", async () => {
  const pool = fakePool();
  const artifact = {
    requirementId: "requirement-renewal",
    prd: {
      id: "prd-renewal",
      data: { idea: "会员续费提醒" },
      markdown: "# 会员续费提醒"
    },
    report: { ready: true, score: 96 }
  };

  const taskPack = await createOrUpdateTaskPackArtifact(pool, artifact, {
    id: "task-pack-renewal",
    now: "2026-05-18T12:00:00.000Z"
  });

  assert.equal(taskPack.id, "task-pack-renewal");
  assert.equal(pool.executed[0].params.requirementId, "requirement-renewal");
  assert.ok(pool.executed[0].params.createdAt instanceof Date);
  assert.equal(JSON.parse(pool.executed[0].params.taskPackDocument).status, "READY");
});

test("getTaskPackArtifact returns null for missing task packs", async () => {
  const pool = fakePool([]);

  assert.equal(await getTaskPackArtifact(pool, "missing"), null);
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
