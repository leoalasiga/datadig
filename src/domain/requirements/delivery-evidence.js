export function createDeliveryEvidence(input = {}, options = {}) {
  const evidence = {
    id: options.id || makeId("evidence", options.requirementId || "requirement"),
    requirementId: clean(options.requirementId),
    status: "SUBMITTED",
    prLink: clean(input.prLink),
    testReport: clean(input.testReport),
    deployLink: clean(input.deployLink),
    notes: clean(input.notes),
    createdBy: clean(options.actor || "owner"),
    createdAt: options.now || new Date().toISOString()
  };

  if (!evidence.prLink && !evidence.testReport && !evidence.deployLink && !evidence.notes) {
    throw new Error("At least one delivery evidence field is required.");
  }

  return evidence;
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
    .slice(0, 40) || "item";
  const suffix = Date.now().toString(36);

  return `${prefix}-${slug}-${suffix}`;
}
