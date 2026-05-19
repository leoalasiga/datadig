import { NextResponse } from "next/server";
import { getDatabasePool } from "../../../../../src/db/client.js";
import { getRequirementRecord } from "../../../../../src/db/requirements-repository.js";
import {
  createDeliveryEvidenceRecord,
  listDeliveryEvidenceByRequirement
} from "../../../../../src/db/delivery-evidence-repository.js";
import { advanceRequirementState } from "../../../../../src/db/requirements-repository.js";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const evidence = await listDeliveryEvidenceByRequirement(getDatabasePool(), id);
    return NextResponse.json({ evidence });
  } catch {
    return NextResponse.json({ message: "Unable to load delivery evidence." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const pool = getDatabasePool();
    const requirement = await getRequirementRecord(pool, id);

    if (!requirement) {
      return NextResponse.json({ message: "Requirement not found." }, { status: 404 });
    }

    const evidence = await createDeliveryEvidenceRecord(pool, id, body, {
      actor: body.actor || "owner"
    });

    const updatedRequirement = await advanceRequirementState(pool, requirement, "NEEDS_ACCEPTANCE");

    return NextResponse.json({ evidence, requirement: updatedRequirement }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit delivery evidence.";
    const status = /at least one delivery evidence field/i.test(message) ? 400 : 500;
    return NextResponse.json({ message }, { status });
  }
}
