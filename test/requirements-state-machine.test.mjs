import test from "node:test";
import assert from "node:assert/strict";

import {
  canTransition,
  getTransition,
  requirementStates
} from "../src/domain/requirements/state-machine.js";

test("allows approved requirement to become packaged by owner", () => {
  assert.equal(canTransition("APPROVED", "PACKAGED", "owner"), true);
});

test("blocks intake from jumping directly to approved", () => {
  assert.equal(canTransition("INTAKE", "APPROVED", "owner"), false);
});

test("returns transition metadata for audit and guard checks", () => {
  const transition = getTransition("REVIEWING", "APPROVED", "reviewer");

  assert.equal(transition.guard, "version-bound approval passed");
  assert.equal(transition.auditEvent, "requirement.approved");
});

test("exports every requirement workflow state", () => {
  assert.deepEqual(requirementStates, [
    "INTAKE",
    "CLARIFYING",
    "PRD_DRAFTED",
    "REVIEWING",
    "APPROVED",
    "PACKAGED",
    "IN_DELIVERY",
    "NEEDS_ACCEPTANCE",
    "ACCEPTED",
    "DEPLOYED",
    "CHANGES_REQUESTED",
    "ROLLED_BACK",
    "SUPERSEDED"
  ]);
});
