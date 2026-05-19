import test from "node:test";
import assert from "node:assert/strict";

import { createRequirement } from "../src/domain/requirements/model.js";
import {
  createPrdRevision,
  isScoreStale,
  scorePrdRevision
} from "../src/domain/prds/revisions.js";

test("PRD revision points to the exact requirement version", () => {
  const requirement = createRequirement(fullRequirementInput(), "pm", {
    id: "requirement-renewal"
  });
  const version = requirement.versions[0];

  const revision = createPrdRevision(version, "ai-builder", {
    id: "prd-revision-1",
    now: "2026-05-19T01:00:00.000Z"
  });

  assert.equal(revision.id, "prd-revision-1");
  assert.equal(revision.requirementVersionId, version.id);
  assert.equal(revision.revisionNumber, 1);
  assert.match(revision.prd.markdown, /会员续费提醒/);
});

test("score report points to the exact PRD revision", () => {
  const requirement = createRequirement(fullRequirementInput(), "pm", {
    id: "requirement-renewal"
  });
  const revision = createPrdRevision(requirement.versions[0], "ai-builder", {
    id: "prd-revision-1"
  });

  const scoreReport = scorePrdRevision(revision, {
    id: "score-report-1",
    now: "2026-05-19T01:05:00.000Z"
  });

  assert.equal(scoreReport.id, "score-report-1");
  assert.equal(scoreReport.prdRevisionId, "prd-revision-1");
  assert.equal(scoreReport.requirementVersionId, requirement.currentVersionId);
  assert.equal(typeof scoreReport.score, "number");
});

test("new PRD revision makes prior score report stale", () => {
  const requirement = createRequirement(fullRequirementInput(), "pm", {
    id: "requirement-renewal"
  });
  const firstRevision = createPrdRevision(requirement.versions[0], "ai-builder", {
    id: "prd-revision-1"
  });
  const secondRevision = createPrdRevision(requirement.versions[0], "ai-builder", {
    id: "prd-revision-2",
    revisionNumber: 2
  });
  const firstScore = scorePrdRevision(firstRevision, { id: "score-report-1" });

  assert.equal(isScoreStale(firstScore, secondRevision), true);
  assert.equal(isScoreStale(firstScore, firstRevision), false);
});

test("score gates still separate readiness from numeric score", () => {
  const requirement = createRequirement(
    {
      ...fullRequirementInput(),
      constraints: ""
    },
    "pm",
    { id: "requirement-renewal" }
  );
  const revision = createPrdRevision(requirement.versions[0], "ai-builder", {
    id: "prd-revision-1"
  });

  const scoreReport = scorePrdRevision(revision);

  assert.equal(typeof scoreReport.score, "number");
  assert.equal(scoreReport.ready, false);
  assert.ok(scoreReport.gates.some((gate) => gate.id === "constraints" && !gate.passed));
});

function fullRequirementInput() {
  return {
    title: "会员续费提醒",
    businessScenario: "运营每天手动筛选即将到期会员",
    requester: "会员运营负责人",
    targetUser: "会员运营专员",
    currentWorkaround: "导出 Excel 后人工筛选并手动提醒",
    desiredOutcome: "提前 7 天自动提醒",
    constraints: "只能读取会员到期时间和手机号",
    successMetrics: "提醒触达率 95%，续费转化提升 10%",
    priority: "P1"
  };
}
