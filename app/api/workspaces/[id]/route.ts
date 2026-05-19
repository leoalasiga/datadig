import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../../src/db/client.js";
import { getWorkspace } from "../../../../src/db/workspaces-repository.js";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workspace = await getWorkspace(getDatabasePool(), id);

  if (!workspace) {
    return NextResponse.json({ message: "Workspace not found." }, { status: 404 });
  }

  return NextResponse.json({ workspace });
}
