import { generatePrd, scorePrd } from "../../prd-engine.js";
import { requirementToPrdIntake } from "../requirements/prd-mapper.js";

export function createPrdRevision(requirementVersion, skillId = "ai-builder", options = {}) {
  const revisionNumber = options.revisionNumber || 1;
  const requirement = {
    id: requirementVersion.requirementId,
    currentVersionId: requirementVersion.id,
    versions: [requirementVersion]
  };
  const prd = options.prd || generatePrd(requirementToPrdIntake(requirement), skillId);

  return {
    id: options.id || `${requirementVersion.id}-prd-r${revisionNumber}`,
    requirementId: requirementVersion.requirementId,
    requirementVersionId: requirementVersion.id,
    revisionNumber,
    skillId,
    prd,
    status: "DRAFT",
    createdAt: options.now || new Date().toISOString()
  };
}

export function scorePrdRevision(prdRevision, options = {}) {
  const report = options.report || scorePrd(prdRevision.prd, prdRevision.skillId);

  return {
    id: options.id || `${prdRevision.id}-score`,
    prdRevisionId: prdRevision.id,
    requirementVersionId: prdRevision.requirementVersionId,
    rubricVersion: options.rubricVersion || "rubric-v1",
    promptVersion: options.promptVersion || "prd-engine-local-v1",
    modelVersion: options.modelVersion || "deterministic-local",
    score: report.score,
    band: report.band,
    ready: report.ready,
    gates: report.gates,
    suggestions: report.suggestions,
    scoredAt: options.now || report.scoredAt || new Date().toISOString()
  };
}

export function isScoreStale(scoreReport, prdRevision) {
  return (
    scoreReport.prdRevisionId !== prdRevision.id ||
    scoreReport.requirementVersionId !== prdRevision.requirementVersionId
  );
}
