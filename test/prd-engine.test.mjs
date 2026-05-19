import test from "node:test";
import assert from "node:assert/strict";

import {
  applySuggestion,
  generatePrd,
  getSkillById,
  scorePrd,
  skills
} from "../src/prd-engine.js";

test("curated skills are non-executable seed records", () => {
  assert.ok(skills.length >= 3);

  for (const skill of skills) {
    assert.equal(skill.trustTier, "curated");
    assert.equal(skill.executable, false);
    assert.ok(Array.isArray(skill.questions));
    assert.ok(Array.isArray(skill.requiredSections));
    assert.ok(!("code" in skill));
  }
});

test("generatePrd creates an executable PRD draft from guided intake and selected skill", () => {
  const prd = generatePrd({
    idea: "让用户用 AI 把粗糙想法生成可执行 PRD，并对 PRD 质量评分",
    targetUser: "AI builders",
    currentWorkaround: "现在靠手写 prompt 和反复问 AI，产出质量不稳定",
    successMetric: "70% 用户根据评分修改 PRD",
    constraints: "MVP 只做 curated non-executable skills"
  }, "ai-builder");

  assert.equal(prd.skillId, "ai-builder");
  assert.match(prd.markdown, /问题陈述/);
  assert.match(prd.markdown, /AI builders/);
  assert.match(prd.markdown, /验收标准/);
  assert.match(prd.markdown, /Coding Agent 就绪度/);
});

test("scorePrd separates numeric score from readiness gates", () => {
  const skill = getSkillById("ai-builder");
  const prd = generatePrd({
    idea: "AI PRD quality scorer",
    targetUser: "",
    currentWorkaround: "",
    successMetric: "",
    constraints: ""
  }, skill.id);

  const report = scorePrd(prd, skill.id);

  assert.equal(report.ready, false);
  assert.ok(report.score < 75);
  assert.ok(report.gates.some((gate) => gate.id === "target_user" && gate.passed === false));
  assert.ok(report.suggestions.length >= 3);
});

test("applySuggestion inserts missing PRD material and improves rescore", () => {
  const draft = generatePrd({
    idea: "AI PRD quality scorer",
    targetUser: "",
    currentWorkaround: "",
    successMetric: "",
    constraints: ""
  }, "ai-builder");
  const before = scorePrd(draft, "ai-builder");

  let revised = draft;
  for (const suggestion of before.suggestions) {
    revised = applySuggestion(revised, suggestion.id);
  }

  const after = scorePrd(revised, "ai-builder");

  assert.ok(after.score > before.score);
  assert.ok(after.gates.filter((gate) => gate.passed).length > before.gates.filter((gate) => gate.passed).length);
});
