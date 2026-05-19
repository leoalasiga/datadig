const requiredQuestionSpecs = [
  {
    key: "targetUser",
    prompt: "第一个使用者是谁？请具体到角色和使用场景。"
  },
  {
    key: "currentWorkaround",
    prompt: "现在不用这个功能时，团队怎么解决这个问题？"
  },
  {
    key: "successMetrics",
    prompt: "什么指标证明这个需求做成了？"
  },
  {
    key: "constraints",
    prompt: "有哪些上线约束、权限、数据或时间边界？"
  }
];

export function analyzeClarificationNeeds(requirement = {}) {
  const normalized = normalizeRequirement(requirement);
  const questions = requiredQuestionSpecs
    .filter((question) => !normalized[question.key])
    .map((question) => ({
      ...question,
      id: `clarification-${question.key}`,
      required: true,
      status: "OPEN"
    }));

  return {
    requirement: normalized,
    sourceContent: normalized.sourceMaterial,
    questions
  };
}

export function answerClarificationQuestion(question, input = {}) {
  const answer = clean(input.answer);

  if (!answer) {
    throw new Error("Clarification answer is required.");
  }

  return {
    questionId: question.id,
    key: question.key,
    status: "ANSWERED",
    answer,
    actor: clean(input.actor) || "owner",
    answeredAt: input.now || new Date().toISOString()
  };
}

export function dismissClarificationQuestion(question, input = {}) {
  const reason = clean(input.reason);

  if (!reason) {
    throw new Error("Dismiss reason is required.");
  }

  return {
    questionId: question.id,
    key: question.key,
    status: "DISMISSED",
    reason,
    actor: clean(input.actor) || "owner",
    dismissedAt: input.now || new Date().toISOString()
  };
}

export function canGeneratePrdFromClarification(analysis, responses = []) {
  const resolvedKeys = new Set(
    responses
      .filter((response) => response.status === "ANSWERED" || response.status === "DISMISSED")
      .map((response) => response.key)
  );

  return analysis.questions.every((question) => resolvedKeys.has(question.key));
}

function normalizeRequirement(requirement) {
  return {
    title: clean(requirement.title),
    businessScenario: clean(requirement.businessScenario),
    targetUser: clean(requirement.targetUser),
    currentWorkaround: clean(requirement.currentWorkaround),
    desiredOutcome: clean(requirement.desiredOutcome),
    constraints: clean(requirement.constraints),
    successMetrics: clean(requirement.successMetrics),
    sourceMaterial: clean(requirement.sourceMaterial)
  };
}

function clean(value) {
  return String(value || "").trim();
}
