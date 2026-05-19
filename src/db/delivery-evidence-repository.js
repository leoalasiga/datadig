import { createDeliveryEvidence } from "../domain/requirements/delivery-evidence.js";

export async function createDeliveryEvidenceRecord(pool, requirementId, input = {}, options = {}) {
  const createdAt = options.now ? new Date(options.now) : new Date();
  const evidence = createDeliveryEvidence(input, {
    id: options.id,
    requirementId,
    actor: options.actor,
    now: createdAt.toISOString()
  });

  await pool.execute(
    `INSERT INTO requirement_delivery_evidence (id, requirement_id, evidence_document, created_at)
     VALUES (:id, :requirementId, CAST(:evidenceDocument AS JSON), :createdAt)`,
    {
      id: evidence.id,
      requirementId,
      evidenceDocument: JSON.stringify(evidence),
      createdAt
    }
  );

  return evidence;
}

export async function listDeliveryEvidenceByRequirement(pool, requirementId) {
  const [rows] = await pool.execute(
    `SELECT evidence_document
     FROM requirement_delivery_evidence
     WHERE requirement_id = :requirementId
     ORDER BY created_at DESC`,
    { requirementId }
  );

  return rows.map((row) => parseJson(row.evidence_document));
}

export async function reviewDeliveryEvidenceRecord(pool, evidenceId, input = {}, options = {}) {
  const decision = clean(input.decision);
  if (!["ACCEPTED", "CHANGES_REQUESTED"].includes(decision)) {
    throw new Error("Delivery evidence decision must be ACCEPTED or CHANGES_REQUESTED.");
  }

  const [rows] = await pool.execute(
    `SELECT evidence_document
     FROM requirement_delivery_evidence
     WHERE id = :id
     LIMIT 1`,
    { id: evidenceId }
  );

  if (!rows[0]) return null;

  const existing = parseJson(rows[0].evidence_document);
  const reviewed = {
    ...existing,
    status: decision,
    reviewedBy: clean(input.reviewer || "reviewer"),
    reviewNotes: clean(input.notes),
    reviewedAt: options.now || new Date().toISOString()
  };

  await pool.execute(
    `UPDATE requirement_delivery_evidence
     SET evidence_document = CAST(:evidenceDocument AS JSON)
     WHERE id = :id`,
    {
      id: evidenceId,
      evidenceDocument: JSON.stringify(reviewed)
    }
  );

  return reviewed;
}

function clean(value) {
  return String(value || "").trim();
}

function parseJson(value) {
  if (typeof value === "string") return JSON.parse(value);
  if (Buffer.isBuffer(value)) return JSON.parse(value.toString("utf8"));
  return value;
}
