import { createRequirement } from "./model.js";

const STORAGE_KEY = "datadig.requirements.v1";

export function createStoredRequirement(storage, input, options = {}) {
  const existing = readRequirements(storage);
  const requirement = createRequirement(input, options.actor || "owner", {
    now: options.now,
    id: options.id
  });
  writeRequirements(storage, [
    ...existing,
    {
      ...requirement,
      workspaceId: options.workspaceId || input.workspaceId || ""
    }
  ]);
  return {
    ...requirement,
    workspaceId: options.workspaceId || input.workspaceId || ""
  };
}

export function getStoredRequirement(storage, id) {
  return readRequirements(storage).find((requirement) => requirement.id === id) || null;
}

export function listStoredRequirements(storage) {
  return readRequirements(storage).sort((left, right) => {
    const leftTime = left.versions[0]?.createdAt || "";
    const rightTime = right.versions[0]?.createdAt || "";
    return rightTime.localeCompare(leftTime);
  });
}

function readRequirements(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRequirements(storage, requirements) {
  storage.setItem(STORAGE_KEY, JSON.stringify(requirements));
}
