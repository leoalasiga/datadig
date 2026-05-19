import { NextResponse } from "next/server";
import { reviewDeliveryEvidenceRecord } from "../../../../../../../src/db/delivery-evidence-repository.js";
import { getDatabasePool } from "../../../../../../../src/db/client.js";
import {
  getRequirementRecord,
  updateRequirementState
} from "../../../../../../../src/db/requirements-repository.js";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; evidenceId: string }> }
) {
  try {
    const { id, evidenceId } = await params;
    const body = await request.json().catch(() => ({}));
    const decision = String(body.decision || "").trim();
    const reviewer = String(body.reviewer || "reviewer").trim();
    const pool = getDatabasePool();
    const requirement = await getRequirementRecord(pool, id);

    if (!requirement) {
      return NextResponse.json({ message: "Requirement not found." }, { status: 404 });
    }

    const evidence = await reviewDeliveryEvidenceRecord(pool, evidenceId, {
      decision,
      reviewer,
      notes: body.notes
    });

    if (!evidence) {
      return NextResponse.json({ message: "Delivery evidence not found." }, { status: 404 });
    }

    const targetState = decision === "ACCEPTED" ? "ACCEPTED" : "CHANGES_REQUESTED";
    const updatedRequirement = await updateRequirementState(pool, requirement, targetState, reviewer);

    return NextResponse.json({ evidence, requirement: updatedRequirement });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to review delivery evidence.";
    const status = /decision must be/i.test(message) || /invalid requirement transition/i.test(message) ? 400 : 500;
    return NextResponse.json({ message }, { status });
  }
}
