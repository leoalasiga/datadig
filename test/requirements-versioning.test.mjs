import test from "node:test";
import assert from "node:assert/strict";

import {
  appendRequirementVersion,
  createAuditEvent,
  createRequirement,
  markSuperseded
} from "../src/domain/requirements/model.js";

test("creating a requirement creates version 1 and points currentVersionId at it", () => {
  const requirement = createRequirement({
    title: "会员续费提醒自动化",
    businessScenario: "运营希望提前提醒即将到期的会员",
    targetUser: "运营负责人"
  }, "owner-1");

  assert.equal(requirement.state, "INTAKE");
  assert.equal(requirement.versions.length, 1);
  assert.equal(requirement.versions[0].number, 1);
  assert.equal(requirement.currentVersionId, requirement.versions[0].id);
  assert.equal(requirement.versions[0].data.title, "会员续费提醒自动化");
});

test("appending a requirement version preserves history and updates currentVersionId", () => {
  const original = createRequirement({
    title: "会员续费提醒自动化",
    targetUser: "运营负责人"
  }, "owner-1");

  const revised = appendRequirementVersion(original, {
    successMetrics: "续费前 7 天提醒触达率达到 95%"
  }, "owner-1");

  assert.equal(original.versions.length, 1);
  assert.equal(revised.versions.length, 2);
  assert.equal(revised.versions[1].number, 2);
  assert.equal(revised.currentVersionId, revised.versions[1].id);
  assert.equal(revised.versions[1].data.successMetrics, "续费前 7 天提醒触达率达到 95%");
});

test("markSuperseded marks derived artifacts stale against a newer requirement version", () => {
  const staleTaskPack = {
    id: "task-pack-1",
    requirementVersionId: "requirement-1-v1",
    status: "CURRENT"
  };

  const superseded = markSuperseded(staleTaskPack, "requirement-1-v2");

  assert.equal(superseded.status, "SUPERSEDED");
  assert.equal(superseded.supersededByVersionId, "requirement-1-v2");
  assert.equal(staleTaskPack.status, "CURRENT");
});

test("createAuditEvent records entity, action, actor, and timestamp", () => {
  const event = createAuditEvent({
    type: "requirement",
    id: "requirement-1"
  }, "requirement.version_created", "owner-1", {
    now: "2026-05-15T10:30:00.000Z"
  });

  assert.equal(event.entityType, "requirement");
  assert.equal(event.entityId, "requirement-1");
  assert.equal(event.action, "requirement.version_created");
  assert.equal(event.actor, "owner-1");
  assert.equal(event.createdAt, "2026-05-15T10:30:00.000Z");
});
