export function requirementToPrdIntake(requirement) {
  const data = requirement?.versions?.at(-1)?.data || {};

  return {
    idea: joinParts(data.title, data.businessScenario, data.desiredOutcome),
    targetUser: buildTargetUser(data),
    currentWorkaround: data.currentWorkaround || "当前替代方案尚未明确，需要在 PRD 修订时补充。",
    successMetric: data.successMetrics,
    constraints: data.constraints,
    acceptanceCriteria: buildAcceptanceCriteria(data),
    securityPrivacy: buildSecurityPrivacy(data),
    codingAgentReadiness: buildCodingAgentReadiness(data)
  };
}

function buildTargetUser(data) {
  const user = data.targetUser || data.requester || "";
  if (!user) return "";
  if (!data.businessScenario) return user;

  return `${user}。使用场景：${stripTrailingPunctuation(data.businessScenario)}`;
}

function buildAcceptanceCriteria(data) {
  const criteria = [
    data.desiredOutcome ? `- 达成结果：${data.desiredOutcome}` : "",
    data.successMetrics ? `- 验证指标：${data.successMetrics}` : "",
    data.constraints ? `- 遵守约束：${data.constraints}` : ""
  ].filter(Boolean);

  return criteria.join("\n");
}

function buildSecurityPrivacy(data) {
  if (data.constraints) {
    return `按需求约束处理权限、数据范围和上线边界：${data.constraints}`;
  }

  return "默认不采集额外敏感数据；权限、日志和数据保留策略需要在评审中确认。";
}

function buildCodingAgentReadiness(data) {
  const title = data.title || "该需求";
  const metric = data.successMetrics || "验收指标待补充";

  return `${title} 的实现任务需要包含页面或接口入口、数据字段、失败状态、验收标准和验证命令。验收指标：${metric}`;
}

function joinParts(...parts) {
  return parts
    .filter(Boolean)
    .map(stripTrailingPunctuation)
    .filter(Boolean)
    .join("。");
}

function stripTrailingPunctuation(value) {
  return String(value || "").trim().replace(/[。！？.!?]+$/g, "");
}
