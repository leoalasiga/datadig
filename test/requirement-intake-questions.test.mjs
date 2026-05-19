import test from "node:test";
import assert from "node:assert/strict";

import { requirementIntakeQuestions } from "../src/domain/requirements/intake-questions.js";

test("conversational intake questions cover every requirement data field", () => {
  const requiredFields = [
    "title",
    "businessScenario",
    "requester",
    "targetUser",
    "currentWorkaround",
    "desiredOutcome",
    "constraints",
    "successMetrics",
    "priority",
    "sourceMaterial"
  ];
  const questionKeys = requirementIntakeQuestions.map((question) => question.key);

  assert.deepEqual(questionKeys, requiredFields);
  assert.equal(new Set(questionKeys).size, requiredFields.length);
});

test("each conversational intake question has product-facing copy", () => {
  for (const question of requirementIntakeQuestions) {
    assert.equal(question.role, "AI 需求专家");
    assert.match(question.prompt, /\S{6,}/);
    assert.match(question.placeholder, /\S{6,}/);
  }
});
