export const requirementStates = [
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
];

const transitions = [
  transition("INTAKE", "CLARIFYING", ["owner"], "rough need saved", "requirement.clarification_started"),
  transition("CLARIFYING", "PRD_DRAFTED", ["owner", "system"], "required questions answered or dismissed", "requirement.prd_drafted"),
  transition("PRD_DRAFTED", "REVIEWING", ["owner"], "score report exists", "requirement.review_requested"),
  transition("REVIEWING", "APPROVED", ["reviewer"], "version-bound approval passed", "requirement.approved"),
  transition("APPROVED", "PACKAGED", ["owner"], "task pack generated from approved PRD revision", "requirement.packaged"),
  transition("PACKAGED", "IN_DELIVERY", ["owner", "builder"], "delivery path selected", "requirement.delivery_started"),
  transition("IN_DELIVERY", "NEEDS_ACCEPTANCE", ["builder"], "evidence attached", "requirement.acceptance_requested"),
  transition("NEEDS_ACCEPTANCE", "ACCEPTED", ["requester", "reviewer"], "required evidence linked to criteria", "requirement.accepted"),
  transition("NEEDS_ACCEPTANCE", "CHANGES_REQUESTED", ["requester", "reviewer"], "failed or insufficient evidence", "requirement.changes_requested"),
  transition("ACCEPTED", "DEPLOYED", ["owner", "builder"], "deployment evidence attached", "requirement.deployed")
];

export function canTransition(from, to, actor) {
  return Boolean(getTransition(from, to, actor));
}

export function getTransition(from, to, actor) {
  if (to === "SUPERSEDED" && requirementStates.includes(from) && from !== "SUPERSEDED") {
    return transition(from, to, ["system"], "newer version created", "requirement.superseded");
  }

  return transitions.find((item) =>
    item.from === from &&
    item.to === to &&
    item.actors.includes(actor)
  ) || null;
}

function transition(from, to, actors, guard, auditEvent) {
  return {
    from,
    to,
    actors,
    guard,
    auditEvent
  };
}
