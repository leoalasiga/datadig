export async function createWorkspace(pool, input = {}, options = {}) {
  const createdAt = options.now ? new Date(options.now) : new Date();
  const workspace = {
    id: options.id || makeId("workspace", input.name || "untitled"),
    name: clean(input.name),
    owner: clean(input.owner),
    goal: clean(input.goal),
    createdAt: createdAt.toISOString()
  };

  await pool.execute(
    `INSERT INTO workspaces (id, name, owner, goal, created_at)
     VALUES (:id, :name, :owner, :goal, :createdAt)`,
    {
      ...workspace,
      createdAt
    }
  );

  return workspace;
}

export async function listWorkspaces(pool) {
  const [rows] = await pool.execute(
    `SELECT id, name, owner, goal, created_at
     FROM workspaces
     ORDER BY created_at DESC`
  );

  return rows.map(normalizeWorkspaceRow);
}

export async function getWorkspace(pool, id) {
  const [rows] = await pool.execute(
    `SELECT id, name, owner, goal, created_at
     FROM workspaces
     WHERE id = :id
     LIMIT 1`,
    { id }
  );

  return rows[0] ? normalizeWorkspaceRow(rows[0]) : null;
}

function normalizeWorkspaceRow(row) {
  return {
    id: row.id,
    name: row.name || "",
    owner: row.owner || "",
    goal: row.goal || "",
    createdAt: toIso(row.created_at)
  };
}

function toIso(value) {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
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
    .slice(0, 32) || "item";
  const suffix = Date.now().toString(36);

  return `${prefix}-${slug}-${suffix}`;
}
