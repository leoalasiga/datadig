export const skills = [
  {
    id: "ai-builder",
    name: "AI 构建者 PRD",
    version: "1.0.0",
    trustTier: "curated",
    executable: false,
    summary: "把产品想法整理成可交给 coding agent 执行的 PRD。",
    questions: [
      "谁会执行这份 PRD？",
      "哪些信息必须让 coding agent 无歧义？",
      "哪些测试能证明构建完成？"
    ],
    requiredSections: [
      "Problem Statement",
      "Target User",
      "Functional Requirements",
      "Acceptance Criteria",
      "Coding-Agent Readiness",
      "Security and Privacy"
    ],
    rubricProfile: "ai-builder"
  },
  {
    id: "saas-mvp",
    name: "SaaS MVP 需求 PRD",
    version: "1.0.0",
    trustTier: "curated",
    executable: false,
    summary: "聚焦 ICP、激活、范围和发布指标。",
    questions: [
      "第一个买家是谁？",
      "哪个高频工作流最痛？",
      "哪个激活事件能证明价值？"
    ],
    requiredSections: [
      "Problem Statement",
      "Target User",
      "Current Workaround",
      "Success Metrics",
      "Acceptance Criteria"
    ],
    rubricProfile: "saas-mvp"
  },
  {
    id: "internal-tool",
    name: "内部工具 PRD",
    version: "1.0.0",
    trustTier: "curated",
    executable: false,
    summary: "补齐操作员流程、权限、审计和恢复路径。",
    questions: [
      "哪个操作员每天使用它？",
      "哪个系统是事实来源？",
      "需要什么审计轨迹？"
    ],
    requiredSections: [
      "Target User",
      "Functional Requirements",
      "Data Model",
      "Security and Privacy",
      "Acceptance Criteria"
    ],
    rubricProfile: "internal-tool"
  }
];

export const gates = [
  {
    id: "problem",
    label: "问题清晰度",
    weight: 15,
    field: "idea",
    section: "Problem Statement",
    missing: "补充更清晰的问题陈述，说明当前痛点。"
  },
  {
    id: "target_user",
    label: "目标用户",
    weight: 15,
    field: "targetUser",
    section: "Target User",
    missing: "明确第一个用户群体和使用场景。"
  },
  {
    id: "current_workaround",
    label: "当前替代方案",
    weight: 10,
    field: "currentWorkaround",
    section: "Current Workaround",
    missing: "说明用户今天如何解决，以及为什么痛苦。"
  },
  {
    id: "success_metric",
    label: "成功指标",
    weight: 10,
    field: "successMetric",
    section: "Success Metrics",
    missing: "定义一个可衡量信号，证明 PRD 有用。"
  },
  {
    id: "constraints",
    label: "范围控制",
    weight: 10,
    field: "constraints",
    section: "Non-Goals",
    missing: "补充约束和非目标，避免实现范围发散。"
  },
  {
    id: "acceptance_criteria",
    label: "验收标准",
    weight: 15,
    field: "acceptanceCriteria",
    section: "Acceptance Criteria",
    missing: "补充实现者可以验证的可测试验收标准。"
  },
  {
    id: "security_privacy",
    label: "安全和隐私",
    weight: 10,
    field: "securityPrivacy",
    section: "Security and Privacy",
    missing: "描述用户数据、隐私约束和安全边界。"
  },
  {
    id: "coding_agent",
    label: "Coding agent 就绪度",
    weight: 15,
    field: "codingAgentReadiness",
    section: "Coding-Agent Readiness",
    missing: "说明输入、输出、边界情况，以及 coding agent 应创建的文件或模块。"
  }
];
