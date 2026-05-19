import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../../../src/db/client.js";
import { getPrdArtifact } from "../../../../../src/db/prd-artifacts-repository.js";
import { advanceRequirementState, getRequirementRecord } from "../../../../../src/db/requirements-repository.js";
import {
  createOrUpdateTaskPackArtifact,
  getTaskPackArtifact
} from "../../../../../src/db/task-pack-artifacts-repository.js";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const taskPack = await getTaskPackArtifact(getDatabasePool(), id);

    if (!taskPack) {
      return NextResponse.json({ message: "Task Pack not found." }, { status: 404 });
    }

    return NextResponse.json({ taskPack });
  } catch {
    return NextResponse.json({ message: "Unable to load Task Pack." }, { status: 500 });
  }
}

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const pool = getDatabasePool();
    const prdArtifact = await getPrdArtifact(pool, id);
    const requirement = await getRequirementRecord(pool, id);

    if (!prdArtifact) {
      return NextResponse.json({ message: "Generate PRD before Task Pack." }, { status: 409 });
    }
    if (!requirement) {
      return NextResponse.json({ message: "Requirement not found." }, { status: 404 });
    }

    if (!prdArtifact.report?.ready) {
      return NextResponse.json({ message: "PRD score gates must pass before Task Pack." }, { status: 409 });
    }

    const taskPack = await createOrUpdateTaskPackArtifact(pool, prdArtifact);
    const updatedRequirement = await advanceRequirementState(pool, requirement, "PACKAGED");
    return NextResponse.json({ taskPack, requirement: updatedRequirement }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Unable to generate Task Pack." }, { status: 500 });
  }
}
