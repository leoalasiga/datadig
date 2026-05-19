import test from "node:test";
import assert from "node:assert/strict";

import { createRequirement, appendRequirementVersion } from "../src/domain/requirements/model.js";
import { createPrdRevision } from "../src/domain/prds/revisions.js";
import {
  approve,
  isApprovalCurrent,
  requestApproval,
  requestChanges
} from "../src/domain/approvals/service.js";

test("reviewer can approve the current PRD revision", () => {
  const { requirement, prdRevision } = createReviewFixture();
  const request = requestApproval(prdRevision, "pm", {
    id: "approval-request-1",
    now: "2026-05-19T02:00:00.000Z"
  });

  const approval = approve(request, "reviewer", "Ready for task packaging.", {
    id: "approval-1",
    now: "2026-05-19T02:05:00.000Z"
  });

  assert.equal(approval.id, "approval-1");
  assert.equal(approval.decision, "APPROVED");
  assert.equal(approval.reviewer, "reviewer");
  assert.equal(approval.requirementVersionId, requirement.currentVersionId);
  assert.equal(approval.prdRevisionId, prdRevision.id);
});

test("requester cannot self-approve when reviewer approval is required", () => {
  const { prdRevision } = createReviewFixture();
  const request = requestApproval(prdRevision, "pm");

  assert.throws(
    () => approve(request, "pm", "I approve my own PRD."),
    /requester cannot self-approve/i
  );
});

test("approval is stale after a new requirement version", () => {
  const { requirement, prdRevision } = createReviewFixture();
  const request = requestApproval(prdRevision, "pm");
  const approval = approve(request, "reviewer", "Ready.");
  const updatedRequirement = appendRequirementVersion(requirement, { constraints: "新增短信限流约束" }, "pm");

  assert.equal(
    isApprovalCurrent(approval, updatedRequirement.versions.at(-1), prdRevision),
    false
  );
});

test("approval is stale after a new PRD revision", () => {
  const { requirement, prdRevision } = createReviewFixture();
  const request = requestApproval(prdRevision, "pm");
  const approval = approve(request, "reviewer", "Ready.");
  const newerPrdRevision = createPrdRevision(requirement.versions[0], "ai-builder", {
    id: "prd-revision-2",
    revisionNumber: 2
  });

  assert.equal(isApprovalCurrent(approval, requirement.versions[0], newerPrdRevision), false);
});

test("changes requested includes decision note", () => {
  const { prdRevision } = createReviewFixture();
  const request = requestApproval(prdRevision, "pm");

  const decision = requestChanges(request, "reviewer", "补充失败状态和验收命令。", {
    id: "approval-1"
  });

  assert.equal(decision.decision, "CHANGES_REQUESTED");
  assert.equal(decision.note, "补充失败状态和验收命令。");
});

function createReviewFixture() {
  const requirement = createRequirement(
    {
      title: "会员续费提醒",
      businessScenario: "运营每天手动筛选即将到期会员",
      requester: "会员运营负责人",
      targetUser: "会员运营专员",
      currentWorkaround: "导出 Excel 后人工筛选并手动提醒",
      desiredOutcome: "提前 7 天自动提醒",
      constraints: "只能读取会员到期时间和手机号",
      successMetrics: "提醒触达率 95%，续费转化提升 10%",
      priority: "P1"
    },
    "pm",
    { id: "requirement-renewal" }
  );
  const prdRevision = createPrdRevision(requirement.versions[0], "ai-builder", {
    id: "prd-revision-1"
  });

  return { requirement, prdRevision };
}
