import { generatePrd, scorePrd } from "../prd-engine.js";
import { requirementToPrdIntake } from "../domain/requirements/prd-mapper.js";

export async function createOrUpdatePrdArtifact(pool, requirement, options = {}) {
  const createdAt = options.now ? new Date(options.now) : new Date();
  const prd = options.prd || generatePrd(requirementToPrdIntake(requirement), options.skillId || "ai-builder");
  const report = options.report || scorePrd(prd, prd.skillId);

  await pool.execute(
    `INSERT INTO requirement_prd_artifacts (requirement_id, prd_document, score_report, created_at)
     VALUES (:requirementId, CAST(:prdDocument AS JSON), CAST(:scoreReport AS JSON), :createdAt)
     ON DUPLICATE KEY UPDATE
       prd_document = VALUES(prd_document),
       score_report = VALUES(score_report),
       updated_at = CURRENT_TIMESTAMP(3)`,
    {
      requirementId: requirement.id,
      prdDocument: JSON.stringify(prd),
      scoreReport: JSON.stringify(report),
      createdAt
    }
  );

  return {
    requirementId: requirement.id,
    prd,
    report
  };
}

export async function getPrdArtifact(pool, requirementId) {
  const [rows] = await pool.execute(
    `SELECT requirement_id, prd_document, score_report
     FROM requirement_prd_artifacts
     WHERE requirement_id = :requirementId
     LIMIT 1`,
    { requirementId }
  );

  if (!rows[0]) return null;

  return {
    requirementId: rows[0].requirement_id,
    prd: parseJson(rows[0].prd_document),
    report: parseJson(rows[0].score_report)
  };
}

function parseJson(value) {
  if (typeof value === "string") return JSON.parse(value);
  if (Buffer.isBuffer(value)) return JSON.parse(value.toString("utf8"));
  return value;
}
