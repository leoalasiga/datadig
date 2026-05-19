import {
  advanceRequirementToState,
  createRequirement,
  transitionRequirementState
} from "../domain/requirements/model.js";

export async function createRequirementRecord(pool, input = {}, options = {}) {
  const createdAt = options.now ? new Date(options.now) : new Date();
  const actor = options.actor || "owner";
  const workspaceId = clean(options.workspaceId || input.workspaceId);
  const requirement = {
    ...createRequirement(input, actor, {
      id: options.id || makeId("requirement", input.title || "untitled"),
      now: createdAt.toISOString()
    }),
    workspaceId
  };

  await pool.execute(
    `INSERT INTO requirements (id, workspace_id, state, current_version_id, document, created_at)
     VALUES (:id, :workspaceId, :state, :currentVersionId, CAST(:document AS JSON), :createdAt)`,
    {
      id: requirement.id,
      workspaceId,
      state: requirement.state,
      currentVersionId: requirement.currentVersionId,
      document: JSON.stringify(requirement),
      createdAt
    }
  );

  return requirement;
}

export async function listRequirementsByWorkspace(pool, workspaceId) {
  const [rows] = await pool.execute(
    `SELECT document
     FROM requirements
     WHERE workspace_id = :workspaceId
     ORDER BY created_at DESC`,
    { workspaceId }
  );

  return rows.map(normalizeRequirementRow);
}

export async function getRequirementRecord(pool, id) {
  const [rows] = await pool.execute(
    `SELECT document
     FROM requirements
     WHERE id = :id
     LIMIT 1`,
    { id }
  );

  return rows[0] ? normalizeRequirementRow(rows[0]) : null;
}

export async function updateRequirementState(pool, requirement, to, actor, options = {}) {
  const updated = transitionRequirementState(requirement, to, actor, options);

  await pool.execute(
    `UPDATE requirements
     SET state = :state,
         document = CAST(:document AS JSON)
     WHERE id = :id`,
    {
      id: updated.id,
      state: updated.state,
      document: JSON.stringify(updated)
    }
  );

  return updated;
}

export async function advanceRequirementState(pool, requirement, to, options = {}) {
  const updated = advanceRequirementToState(requirement, to, options);

  await pool.execute(
    `UPDATE requirements
     SET state = :state,
         document = CAST(:document AS JSON)
     WHERE id = :id`,
    {
      id: updated.id,
      state: updated.state,
      document: JSON.stringify(updated)
    }
  );

  return updated;
}

function normalizeRequirementRow(row) {
  if (typeof row.document === "string") {
    return JSON.parse(row.document);
  }

  if (Buffer.isBuffer(row.document)) {
    return JSON.parse(row.document.toString("utf8"));
  }

  return row.document;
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
  const suffix = Date.now().toString(36);

  return `${prefix}-${slug}-${suffix}`;
}
