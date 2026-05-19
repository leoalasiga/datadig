import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../../src/db/client.js";
import { getRequirementRecord } from "../../../../src/db/requirements-repository.js";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const requirement = await getRequirementRecord(getDatabasePool(), id);

    if (!requirement) {
      return NextResponse.json({ message: "Requirement not found." }, { status: 404 });
    }

    return NextResponse.json({ requirement });
  } catch {
    return NextResponse.json({ message: "Unable to load requirement." }, { status: 500 });
  }
}
