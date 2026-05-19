export function createTaskPackFromPrdArtifact(artifact, options = {}) {
  const prd = artifact.prd || {};
  const data = prd.data || {};
  const title = data.idea || "未命名需求";
  const now = options.now || new Date().toISOString();

  return {
    id: options.id || makeId("task-pack", title),
    requirementId: artifact.requirementId,
    sourcePrdId: prd.id || "",
    status: artifact.report?.ready ? "READY" : "BLOCKED",
    summary: title,
    createdAt: now,
    tasks: [
      createTask("scope", "梳理实现边界", [
        `确认需求范围：${title}`,
        `目标用户：${data.targetUser || "未明确"}`,
        `验收标准：${data.acceptanceCriteria || "未明确"}`
      ]),
      createTask("implementation", "实现核心流程", [
        "按 PRD 补齐页面、接口、数据字段和失败状态。",
        data.codingAgentReadiness || "实现任务需要包含明确文件、接口和验证命令。"
      ]),
      createTask("verification", "验证并提交交付证据", [
        "运行自动化测试和生产构建。",
        "在交付页粘贴 PR、测试报告、部署链接或截图证据。"
      ])
    ],
    verification: {
      commands: ["npm test", "npm run build"],
      evidenceRequired: ["PR 链接", "测试报告", "部署或预览链接"]
    }
  };
}

function createTask(id, title, acceptance) {
  return {
    id,
    title,
    owner: "coding-agent",
    status: "TODO",
    acceptance: acceptance.filter(Boolean)
  };
}

function makeId(prefix, value) {
  const slug = String(value || "item")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "item";
  const suffix = Date.now().toString(36);

  return `${prefix}-${slug}-${suffix}`;
}
