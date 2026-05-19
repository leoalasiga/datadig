import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../src/db/client.js";
import { createWorkspace, listWorkspaces } from "../../../src/db/workspaces-repository.js";

export async function GET() {
  const workspaces = await listWorkspaces(getDatabasePool());
  return NextResponse.json({ workspaces });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim();

  if (!name) {
    return NextResponse.json({ message: "Workspace name is required." }, { status: 400 });
  }

  const workspace = await createWorkspace(getDatabasePool(), {
    name,
    owner: body.owner,
    goal: body.goal
  });

  return NextResponse.json({ workspace }, { status: 201 });
}
