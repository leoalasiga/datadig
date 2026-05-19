import { getTransition } from "./state-machine.js";

const workflowPath = [
  "INTAKE",
  "CLARIFYING",
  "PRD_DRAFTED",
  "REVIEWING",
  "APPROVED",
  "PACKAGED",
  "IN_DELIVERY",
  "NEEDS_ACCEPTANCE",
  "ACCEPTED"
];

const workflowActors = {
  CLARIFYING: "owner",
  PRD_DRAFTED: "system",
  REVIEWING: "owner",
  APPROVED: "reviewer",
  PACKAGED: "owner",
  IN_DELIVERY: "owner",
  NEEDS_ACCEPTANCE: "builder",
  ACCEPTED: "reviewer"
};

export function createRequirement(input = {}, actor, options = {}) {
  const id = options.id || makeId("requirement", input.title || "untitled");
  const version = createRequirementVersion(id, 1, normalizeRequirementData(input), actor, options);

  return {
    id,
    state: "INTAKE",
    currentVersionId: version.id,
    versions: [version],
    auditEvents: [
      createAuditEvent({ type: "requirement", id }, "requirement.created", actor, options),
      createAuditEvent({ type: "requirement", id }, "requirement.version_created", actor, options)
    ]
  };
}

export function transitionRequirementState(requirement, to, actor, options = {}) {
  const transition = getTransition(requirement.state, to, actor);

  if (!transition) {
    throw new Error(`Invalid requirement transition: ${requirement.state} -> ${to} by ${actor}`);
  }

  return {
    ...requirement,
    state: to,
    auditEvents: [
      ...(requirement.auditEvents || []),
      createAuditEvent({ type: "requirement", id: requirement.id }, transition.auditEvent, actor, options)
    ]
  };
}

export function advanceRequirementToState(requirement, targetState, options = {}) {
  const currentIndex = workflowPath.indexOf(requirement.state);
  const targetIndex = workflowPath.indexOf(targetState);

  if (currentIndex === -1 || targetIndex === -1) {
    throw new Error(`Unknown requirement workflow target: ${targetState}`);
  }

  if (currentIndex >= targetIndex) {
    return requirement;
  }

  return workflowPath.slice(currentIndex + 1, targetIndex + 1).reduce((current, nextState) => {
    return transitionRequirementState(current, nextState, workflowActors[nextState], options);
  }, requirement);
}

export function appendRequirementVersion(requirement, patch = {}, actor, options = {}) {
  const previousVersion = requirement.versions.at(-1);
  const nextNumber = previousVersion.number + 1;
  const data = normalizeRequirementData({
    ...previousVersion.data,
    ...patch
  });
  const version = createRequirementVersion(requirement.id, nextNumber, data, actor, options);

  return {
    ...requirement,
    currentVersionId: version.id,
    versions: [...requirement.versions, version],
    auditEvents: [
      ...requirement.auditEvents,
      createAuditEvent({ type: "requirement", id: requirement.id }, "requirement.version_created", actor, options)
    ]
  };
}

export function markSuperseded(artifact, newerVersionId) {
  return {
    ...artifact,
    status: "SUPERSEDED",
    supersededByVersionId: newerVersionId
  };
}

export function createAuditEvent(entity, action, actor, options = {}) {
  return {
    id: options.id || makeId("audit", `${entity.type}-${entity.id}-${action}`),
    entityType: entity.type,
    entityId: entity.id,
    action,
    actor,
    createdAt: options.now || new Date().toISOString()
  };
}

function createRequirementVersion(requirementId, number, data, actor, options) {
  return {
    id: `${requirementId}-v${number}`,
    requirementId,
    number,
    data,
    createdBy: actor,
    createdAt: options.now || new Date().toISOString()
  };
}

function normalizeRequirementData(input) {
  return {
    title: clean(input.title),
    businessScenario: clean(input.businessScenario),
    requester: clean(input.requester),
    targetUser: clean(input.targetUser),
    currentWorkaround: clean(input.currentWorkaround),
    desiredOutcome: clean(input.desiredOutcome),
    constraints: clean(input.constraints),
    successMetrics: clean(input.successMetrics),
    priority: clean(input.priority),
    sourceMaterial: clean(input.sourceMaterial)
  };
}

function clean(value) {
  return String(value || "").trim();
}

function makeId(prefix, value) {
  const slug = String(value || "item")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "item";

  return `${prefix}-${slug}`;
}
