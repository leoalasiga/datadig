import test from "node:test";
import assert from "node:assert/strict";

import { createDeliveryEvidence } from "../src/domain/requirements/delivery-evidence.js";
import {
  createDeliveryEvidenceRecord,
  listDeliveryEvidenceByRequirement
} from "../src/db/delivery-evidence-repository.js";

test("createDeliveryEvidence normalizes manual delivery evidence", () => {
  const evidence = createDeliveryEvidence({
    prLink: " https://example.com/pr/1 ",
    testReport: "npm test 通过",
    deployLink: "https://preview.example.com",
    notes: "已完成冒烟"
  }, {
    id: "evidence-1",
    requirementId: "requirement-renewal",
    actor: "pm",
    now: "2026-05-18T13:00:00.000Z"
  });

  assert.equal(evidence.id, "evidence-1");
  assert.equal(evidence.requirementId, "requirement-renewal");
  assert.equal(evidence.status, "SUBMITTED");
  assert.equal(evidence.prLink, "https://example.com/pr/1");
  assert.equal(evidence.createdBy, "pm");
});

test("createDeliveryEvidence rejects empty evidence", () => {
  assert.throws(() => createDeliveryEvidence({
    prLink: " ",
    testReport: "",
    deployLink: "",
    notes: ""
  }, {
    requirementId: "requirement-renewal"
  }), /at least one delivery evidence field/i);
});

test("createDeliveryEvidenceRecord persists evidence documents", async () => {
  const pool = fakePool();

  const evidence = await createDeliveryEvidenceRecord(pool, "requirement-renewal", {
    prLink: "https://example.com/pr/1",
    testReport: "npm test 通过"
  }, {
    id: "evidence-1",
    actor: "pm",
    now: "2026-05-18T13:00:00.000Z"
  });

  assert.equal(evidence.id, "evidence-1");
  assert.equal(pool.executed[0].params.requirementId, "requirement-renewal");
  assert.ok(pool.executed[0].params.createdAt instanceof Date);
  assert.equal(JSON.parse(pool.executed[0].params.evidenceDocument).status, "SUBMITTED");
});

test("listDeliveryEvidenceByRequirement returns newest evidence first", async () => {
  const pool = fakePool([
    {
      evidence_document: JSON.stringify({ id: "evidence-2", createdAt: "2026-05-18T14:00:00.000Z" })
    },
    {
      evidence_document: JSON.stringify({ id: "evidence-1", createdAt: "2026-05-18T13:00:00.000Z" })
    }
  ]);

  const evidence = await listDeliveryEvidenceByRequirement(pool, "requirement-renewal");

  assert.deepEqual(evidence.map((item) => item.id), ["evidence-2", "evidence-1"]);
  assert.equal(pool.executed[0].params.requirementId, "requirement-renewal");
});

function fakePool(rows = []) {
  return {
    executed: [],
    async execute(sql, params = {}) {
      this.executed.push({ sql, params });
      return [rows];
    }
  };
}
