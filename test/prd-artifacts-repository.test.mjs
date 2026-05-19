import test from "node:test";
import assert from "node:assert/strict";

import { createRequirement } from "../src/domain/requirements/model.js";
import { requirementToPrdIntake } from "../src/domain/requirements/prd-mapper.js";
import {
  createOrUpdatePrdArtifact,
  getPrdArtifact
} from "../src/db/prd-artifacts-repository.js";

test("requirementToPrdIntake maps conversational requirement fields into PRD intake", () => {
  const requirement = createRequirement({
    title: "会员续费提醒",
    businessScenario: "运营每天手动筛选即将到期会员",
    targetUser: "会员运营负责人",
    desiredOutcome: "提前 7 天自动提醒",
    successMetrics: "续费转化提升 10%",
    constraints: "只能读取会员到期时间和手机号"
  }, "pm");

  const intake = requirementToPrdIntake(requirement);

  assert.match(intake.idea, /会员续费提醒/);
  assert.equal(intake.targetUser, "会员运营负责人。使用场景：运营每天手动筛选即将到期会员");
  assert.match(intake.acceptanceCriteria, /续费转化提升 10%/);
  assert.match(intake.securityPrivacy, /只能读取会员到期时间和手机号/);
});

test("createOrUpdatePrdArtifact upserts PRD and score report", async () => {
  const pool = fakePool();
  const requirement = createRequirement({ title: "会员续费提醒" }, "pm", {
    id: "requirement-renewal"
  });

  const artifact = await createOrUpdatePrdArtifact(pool, requirement, {
    now: "2026-05-18T11:00:00.000Z"
  });

  assert.equal(artifact.requirementId, "requirement-renewal");
  assert.match(artifact.prd.markdown, /会员续费提醒/);
  assert.equal(pool.executed[0].params.requirementId, "requirement-renewal");
  assert.ok(pool.executed[0].params.createdAt instanceof Date);
  assert.equal(JSON.parse(pool.executed[0].params.prdDocument).revision, 1);
});

test("getPrdArtifact returns null for missing artifacts", async () => {
  const pool = fakePool([]);

  assert.equal(await getPrdArtifact(pool, "missing"), null);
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
