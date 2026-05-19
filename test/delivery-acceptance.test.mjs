import test from "node:test";
import assert from "node:assert/strict";

import {
  advanceRequirementToState,
  transitionRequirementState
} from "../src/domain/requirements/model.js";
import { createDeliveryEvidence } from "../src/domain/requirements/delivery-evidence.js";
import {
  reviewDeliveryEvidenceRecord
} from "../src/db/delivery-evidence-repository.js";
import {
  updateRequirementState
} from "../src/db/requirements-repository.js";

test("transitionRequirementState records valid acceptance transitions", () => {
  const requirement = {
    id: "requirement-renewal",
    state: "NEEDS_ACCEPTANCE",
    auditEvents: []
  };

  const accepted = transitionRequirementState(requirement, "ACCEPTED", "reviewer", {
    now: "2026-05-18T14:00:00.000Z"
  });

  assert.equal(accepted.state, "ACCEPTED");
  assert.equal(accepted.auditEvents[0].action, "requirement.accepted");
});

test("transitionRequirementState rejects invalid actors", () => {
  assert.throws(() => transitionRequirementState({
    id: "requirement-renewal",
    state: "NEEDS_ACCEPTANCE",
    auditEvents: []
  }, "ACCEPTED", "builder"), /invalid requirement transition/i);
});

test("advanceRequirementToState records intermediate workflow transitions", () => {
  const requirement = {
    id: "requirement-renewal",
    state: "INTAKE",
    auditEvents: []
  };

  const packaged = advanceRequirementToState(requirement, "PACKAGED", {
    now: "2026-05-18T14:00:00.000Z"
  });

  assert.equal(packaged.state, "PACKAGED");
  assert.deepEqual(packaged.auditEvents.map((event) => event.action), [
    "requirement.clarification_started",
    "requirement.prd_drafted",
    "requirement.review_requested",
    "requirement.approved",
    "requirement.packaged"
  ]);
});

test("advanceRequirementToState never regresses an accepted requirement", () => {
  const requirement = {
    id: "requirement-renewal",
    state: "ACCEPTED",
    auditEvents: []
  };

  assert.equal(advanceRequirementToState(requirement, "NEEDS_ACCEPTANCE").state, "ACCEPTED");
});

test("reviewDeliveryEvidenceRecord marks evidence accepted with reviewer notes", async () => {
  const existing = createDeliveryEvidence({ prLink: "https://example.com/pr/1" }, {
    id: "evidence-1",
    requirementId: "requirement-renewal",
    now: "2026-05-18T13:00:00.000Z"
  });
  const pool = fakePool([{ evidence_document: JSON.stringify(existing) }]);

  const reviewed = await reviewDeliveryEvidenceRecord(pool, "evidence-1", {
    decision: "ACCEPTED",
    reviewer: "qa",
    notes: "验收通过"
  }, {
    now: "2026-05-18T14:00:00.000Z"
  });

  assert.equal(reviewed.status, "ACCEPTED");
  assert.equal(reviewed.reviewedBy, "qa");
  assert.equal(reviewed.reviewNotes, "验收通过");
  assert.equal(JSON.parse(pool.executed[1].params.evidenceDocument).status, "ACCEPTED");
});

test("updateRequirementState persists state changes in column and document", async () => {
  const requirement = {
    id: "requirement-renewal",
    state: "NEEDS_ACCEPTANCE",
    currentVersionId: "requirement-renewal-v1",
    versions: [],
    auditEvents: []
  };
  const pool = fakePool();

  const updated = await updateRequirementState(pool, requirement, "ACCEPTED", "reviewer", {
    now: "2026-05-18T14:00:00.000Z"
  });

  assert.equal(updated.state, "ACCEPTED");
  assert.equal(pool.executed[0].params.state, "ACCEPTED");
  assert.equal(JSON.parse(pool.executed[0].params.document).state, "ACCEPTED");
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
