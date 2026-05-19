const STORAGE_KEY = "datadig.workspaces.v1";

export function createStoredWorkspace(storage, input = {}, options = {}) {
  const existing = readWorkspaces(storage);
  const workspace = {
    id: options.id || makeId("workspace", input.name || "untitled"),
    name: clean(input.name),
    owner: clean(input.owner),
    goal: clean(input.goal),
    createdAt: options.now || new Date().toISOString()
  };

  writeWorkspaces(storage, [...existing, workspace]);
  return workspace;
}

export function getStoredWorkspace(storage, id) {
  return readWorkspaces(storage).find((workspace) => workspace.id === id) || null;
}

export function listStoredWorkspaces(storage) {
  return readWorkspaces(storage).sort((left, right) =>
    String(right.createdAt || "").localeCompare(String(left.createdAt || ""))
  );
}

function readWorkspaces(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWorkspaces(storage, workspaces) {
  storage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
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
