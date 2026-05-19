import { gates, skills } from "./seed-data.js";

const suggestionText = {
  problem: "这份 PRD 解决的核心痛点：把模糊产品意图转成可执行实现规格。",
  target_user: "主要用户：需要 coding-agent-ready PRD 的 AI builders，他们会把 PRD 交给用户、工程师或 coding agent 执行。",
  current_workaround: "当前替代方案：用户手写 prompt、反复重新生成草稿，并手动检查缺口。产出质量不稳定，执行细节经常缺失。",
  success_metric: "成功指标：至少 60% 用户会在评分后修订 PRD，并且生成的 PRD 在一次修订循环后提升一个就绪等级。",
  constraints: "Alpha 非目标：不做可执行自定义技能、不做公共市场、不做 PDF 导出、不做完整 admin UI、不做组织级自定义 rubric。",
  acceptance_criteria: "- 用户可以完成录入、选择精选技能并生成 PRD。\n- PRD 会得到独立的数字评分和就绪门槛。\n- 用户可以应用至少一条建议并重新评分。\n- Markdown 导出包含最新版 PRD 和评分摘要。",
  security_privacy: "安全和隐私：v1 技能是精选的非执行模板。用户 PRD 内容被视为敏感产品策略。默认日志不保存原始 PRD 内容。",
  coding_agent: "Coding agent 就绪度：实现任务必须包含明确验收标准、预期文件或模块、边界情况、失败状态和验证命令。"
};

export { skills };

export function getSkillById(skillId) {
  const skill = skills.find((item) => item.id === skillId);
  if (!skill) {
    throw new Error(`Unknown skill: ${skillId}`);
  }
  return skill;
}

export function generatePrd(intake, skillId = "ai-builder") {
  const skill = getSkillById(skillId);
  const data = normalizeIntake(intake);
  const markdown = renderMarkdown(data, skill);

  return {
    id: `prd-${Date.now()}`,
    skillId: skill.id,
    skillName: skill.name,
    data,
    markdown,
    revision: 1,
    generatedAt: new Date().toISOString()
  };
}

export function scorePrd(prd, skillId = prd.skillId) {
  const skill = getSkillById(skillId);
  const scoredGates = gates.map((gate) => scoreGate(prd.data, gate, skill));
  const rawScore = scoredGates.reduce((sum, gate) => sum + gate.points, 0);
  const missingSecurity = scoredGates.some((gate) => gate.id === "security_privacy" && !gate.passed);
  const score = missingSecurity ? Math.min(rawScore, 59) : rawScore;
  const readinessGates = scoredGates.map(({ id, label, passed, evidence, message }) => ({
    id,
    label,
    passed,
    evidence,
    message
  }));

  return {
    score,
    band: scoreBand(score),
    ready: score >= 90 && readinessGates.every((gate) => gate.passed),
    gates: readinessGates,
    suggestions: scoredGates
      .filter((gate) => !gate.passed)
      .map((gate) => ({
        id: gate.id,
        title: gate.label,
        action: gate.message,
        insert: suggestionText[gate.id]
      })),
    scoredAt: new Date().toISOString()
  };
}

export function applySuggestion(prd, suggestionId) {
  const gate = gates.find((item) => item.id === suggestionId);
  if (!gate) {
    return prd;
  }

  const nextData = {
    ...prd.data,
    [gate.field]: suggestionText[suggestionId] || prd.data[gate.field]
  };
  const skill = getSkillById(prd.skillId);

  return {
    ...prd,
    data: nextData,
    markdown: renderMarkdown(nextData, skill),
    revision: prd.revision + 1,
    updatedAt: new Date().toISOString()
  };
}

export function exportMarkdown(prd, report) {
  const status = report.ready ? "所有就绪门槛已通过" : `${report.band}，${report.suggestions.length} 个阻塞项`;
  return `${prd.markdown}

---

## 评分摘要

- 分数：${report.score}/100
- 状态：${status}
- 技能：${prd.skillName}

### 就绪门槛

${report.gates.map((gate) => `- ${gate.passed ? "[x]" : "[ ]"} ${gate.label}：${gate.message}`).join("\n")}
`;
}

function normalizeIntake(intake) {
  return {
    idea: clean(intake.idea),
    targetUser: clean(intake.targetUser),
    currentWorkaround: clean(intake.currentWorkaround),
    successMetric: clean(intake.successMetric),
    constraints: clean(intake.constraints),
    acceptanceCriteria: clean(intake.acceptanceCriteria),
    securityPrivacy: clean(intake.securityPrivacy),
    codingAgentReadiness: clean(intake.codingAgentReadiness)
  };
}

function clean(value) {
  return String(value || "").trim();
}

function scoreGate(data, gate, skill) {
  const value = clean(data[gate.field]);
  const skillRequires = skill.requiredSections.includes(gate.section);
  const minLength = skillRequires ? 18 : 8;
  const passed = value.length >= minLength;
  const partial = value.length > 0 && !passed;
  const points = passed ? gate.weight : partial ? Math.floor(gate.weight * 0.35) : 0;

  return {
    ...gate,
    passed,
    points,
    evidence: value || "Absent",
    message: passed ? "已有具体证据，门槛通过。" : gate.missing
  };
}

function scoreBand(score) {
  if (score >= 90) return "全部就绪门槛已通过";
  if (score >= 75) return "可构建，仍有小缺口";
  if (score >= 60) return "需要产品修订";
  return "未就绪";
}

function renderMarkdown(data, skill) {
  return `# ${data.idea || "Untitled PRD"}

## 问题陈述

${data.idea || "[缺失] 描述这份 PRD 要解决的问题。"}

## 目标用户

${data.targetUser || "[缺失] 明确第一个用户群体。"}

## 当前替代方案

${data.currentWorkaround || "[缺失] 说明今天如何解决这个问题。"}

## 功能需求

- 使用「${skill.name}」精选技能画像。
- 根据引导式录入生成结构化 PRD。
- 用数字质量分和就绪门槛评分 PRD。
- 支持用户修订并重新评分 PRD。

## 非目标

${data.constraints || "[缺失] 补充约束和非目标。"}

## 成功指标

${data.successMetric || "[缺失] 补充一个可衡量成功指标。"}

## 验收标准

${data.acceptanceCriteria || "[缺失] 补充可测试的验收标准。"}

## 安全和隐私

${data.securityPrivacy || "[缺失] 描述安全和隐私边界。"}

## Coding Agent 就绪度

${data.codingAgentReadiness || "[缺失] 说明 coding agent 执行这份 PRD 所需的信息。"}

## 开放问题

- 哪个就绪门槛最先阻塞实现？
- 什么证据能让评分更可信？
`;
}
