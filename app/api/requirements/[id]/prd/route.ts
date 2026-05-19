import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../../../src/db/client.js";
import { getRequirementRecord } from "../../../../../src/db/requirements-repository.js";
import {
  createOrUpdatePrdArtifact,
  getPrdArtifact
} from "../../../../../src/db/prd-artifacts-repository.js";
import { advanceRequirementState } from "../../../../../src/db/requirements-repository.js";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const artifact = await getPrdArtifact(getDatabasePool(), id);

    if (!artifact) {
      return NextResponse.json({ message: "PRD artifact not found." }, { status: 404 });
    }

    return NextResponse.json({ artifact });
  } catch {
    return NextResponse.json({ message: "Unable to load PRD artifact." }, { status: 500 });
  }
}

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const pool = getDatabasePool();
    const requirement = await getRequirementRecord(pool, id);

    if (!requirement) {
      return NextResponse.json({ message: "Requirement not found." }, { status: 404 });
    }

    const artifact = await createOrUpdatePrdArtifact(pool, requirement);
    const updatedRequirement = await advanceRequirementState(pool, requirement, "PRD_DRAFTED");
    return NextResponse.json({ artifact, requirement: updatedRequirement }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to generate PRD artifact." }, { status: 500 });
  }
}
