import { createTaskPackFromPrdArtifact } from "../domain/requirements/task-pack.js";

export async function createOrUpdateTaskPackArtifact(pool, prdArtifact, options = {}) {
  const createdAt = options.now ? new Date(options.now) : new Date();
  const taskPack = createTaskPackFromPrdArtifact(prdArtifact, {
    id: options.id,
    now: createdAt.toISOString()
  });

  await pool.execute(
    `INSERT INTO requirement_task_pack_artifacts (requirement_id, task_pack_document, created_at)
     VALUES (:requirementId, CAST(:taskPackDocument AS JSON), :createdAt)
     ON DUPLICATE KEY UPDATE
       task_pack_document = VALUES(task_pack_document),
       updated_at = CURRENT_TIMESTAMP(3)`,
    {
      requirementId: prdArtifact.requirementId,
      taskPackDocument: JSON.stringify(taskPack),
      createdAt
    }
  );

  return taskPack;
}

export async function getTaskPackArtifact(pool, requirementId) {
  const [rows] = await pool.execute(
    `SELECT task_pack_document
     FROM requirement_task_pack_artifacts
     WHERE requirement_id = :requirementId
     LIMIT 1`,
    { requirementId }
  );

  return rows[0] ? parseJson(rows[0].task_pack_document) : null;
}

function parseJson(value) {
  if (typeof value === "string") return JSON.parse(value);
  if (Buffer.isBuffer(value)) return JSON.parse(value.toString("utf8"));
  return value;
}
