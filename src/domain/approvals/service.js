export function requestApproval(prdRevision, actor, options = {}) {
  return {
    id: options.id || `${prdRevision.id}-approval-request`,
    requirementId: prdRevision.requirementId,
    requirementVersionId: prdRevision.requirementVersionId,
    prdRevisionId: prdRevision.id,
    requestedBy: clean(actor) || "owner",
    status: "PENDING",
    requestedAt: options.now || new Date().toISOString()
  };
}

export function approve(request, reviewer, note = "", options = {}) {
  return completeApprovalRequest(request, reviewer, note, "APPROVED", options);
}

export function requestChanges(request, reviewer, note, options = {}) {
  if (!clean(note)) {
    throw new Error("Decision note is required when requesting changes.");
  }

  return completeApprovalRequest(request, reviewer, note, "CHANGES_REQUESTED", options);
}

export function isApprovalCurrent(approval, requirementVersion, prdRevision) {
  return (
    approval.decision === "APPROVED" &&
    approval.requirementVersionId === requirementVersion.id &&
    approval.prdRevisionId === prdRevision.id
  );
}

function completeApprovalRequest(request, reviewer, note, decision, options) {
  const normalizedReviewer = clean(reviewer);

  if (!normalizedReviewer) {
    throw new Error("Reviewer is required.");
  }
  if (request.status !== "PENDING") {
    throw new Error("Approval request is already completed.");
  }
  if (normalizedReviewer === request.requestedBy) {
    throw new Error("Requester cannot self-approve when reviewer approval is required.");
  }

  return {
    id: options.id || `${request.id}-${decision.toLowerCase()}`,
    requestId: request.id,
    requirementId: request.requirementId,
    requirementVersionId: request.requirementVersionId,
    prdRevisionId: request.prdRevisionId,
    requestedBy: request.requestedBy,
    reviewer: normalizedReviewer,
    decision,
    note: clean(note),
    decidedAt: options.now || new Date().toISOString()
  };
}

function clean(value) {
  return String(value || "").trim();
}
