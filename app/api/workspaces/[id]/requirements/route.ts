import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../../../src/db/client.js";
import { getWorkspace } from "../../../../../src/db/workspaces-repository.js";
import {
  createRequirementRecord,
  listRequirementsByWorkspace
} from "../../../../../src/db/requirements-repository.js";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const pool = getDatabasePool();
    const workspace = await getWorkspace(pool, id);

    if (!workspace) {
      return NextResponse.json({ message: "Workspace not found." }, { status: 404 });
    }

    const requirements = await listRequirementsByWorkspace(pool, id);
    return NextResponse.json({ requirements });
  } catch {
    return NextResponse.json({ message: "Unable to load requirements." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const title = String(body.title || "").trim();

    if (!title) {
      return NextResponse.json({ message: "Requirement title is required." }, { status: 400 });
    }

    const pool = getDatabasePool();
    const workspace = await getWorkspace(pool, id);

    if (!workspace) {
      return NextResponse.json({ message: "Workspace not found." }, { status: 404 });
    }

    const requirement = await createRequirementRecord(pool, body, {
      workspaceId: id,
      actor: body.requester || workspace.owner || "owner"
    });

    return NextResponse.json({ requirement }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to create requirement." }, { status: 500 });
  }
}
