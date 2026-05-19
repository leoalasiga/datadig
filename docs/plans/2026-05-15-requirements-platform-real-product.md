# Requirements Platform Real Product Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the first real product slice of the requirements platform: rough business need -> AI clarification -> scored PRD revision -> task pack export -> manual delivery evidence -> acceptance decision.

**Architecture:** Migrate from the current static demo toward a real app foundation with typed domain modules first, then add persistence, auth, and UI. Keep the first release narrow: one project workspace, versioned requirements, PRD revisions, task packs, manual evidence, and acceptance. External Coding Loop integrations are deferred behind a provider interface because no internal API exists yet.

**Tech Stack:** Next.js + TypeScript app shell, Postgres-backed domain model, Drizzle or Prisma for DB access, Node test runner or Vitest for domain tests, Playwright for E2E once UI routes exist. The current vanilla JS PRD engine stays as reference behavior during migration.

---

## Decisions From Approval

- Alpha user: business/product owner working with AI builders.
- Build path: real product site, not static prototype.
- Coding Loop: no internal API yet, so v1 uses task pack export and manual evidence ingestion.
- V1 product loop: `rough need -> clarification -> scored PRD -> task pack export -> manual evidence -> acceptance`.

## Task 1: Preserve Existing Demo As Legacy Reference

**Files:**
- Create: `legacy/static-demo/README.md`
- Move or copy later during implementation: `index.html`, `styles.css`, `server.mjs`, `src/app.js`, `src/prd-engine.js`, `src/seed-data.js`, `src/openai-client.js`, `test/*.mjs`

**Step 1: Write the migration note**

Create `legacy/static-demo/README.md` explaining:

```markdown
# Static Demo Reference

This folder preserves the original DataDig PRD scoring demo behavior while the product migrates to the real requirements platform.

Do not add new platform features here. New product work belongs in the app/domain modules.
```

**Step 2: Run current tests**

Run:

```bash
npm test
```

Expected: all existing tests pass before migration starts.

**Step 3: Commit**

```bash
git add legacy/static-demo/README.md
git commit -m "docs: preserve static demo migration boundary"
```

## Task 2: Scaffold Real App Foundation

**Files:**
- Modify: `package.json`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/requirements/page.tsx`
- Create: `app/requirements/[id]/page.tsx`
- Create: `src/domain/index.ts`
- Create: `src/domain/requirements/types.ts`

**Step 1: Add app dependencies**

Use the current stable Next.js setup when executing this plan. Keep the initial app minimal:

```bash
npm install next react react-dom typescript @types/node @types/react @types/react-dom
```

Add scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "test": "node --test",
    "serve": "node server.mjs"
  }
}
```

**Step 2: Create app shell routes**

`app/page.tsx` redirects or links to `/requirements`.

`app/requirements/page.tsx` renders the operational inbox:

- New Requirement
- Needs Clarification
- Awaiting Review
- In Delivery
- Needs Acceptance

`app/requirements/[id]/page.tsx` renders tabs:

- Intake
- Clarification
- PRD
- Score
- Task Pack
- Delivery
- Activity

**Step 3: Run build**

Run:

```bash
npm run build
```

Expected: Next.js app builds.

**Step 4: Commit**

```bash
git add package.json app src/domain
git commit -m "feat: scaffold requirements platform app"
```

## Task 3: Implement Requirement Domain State Machine

**Files:**
- Create: `src/domain/requirements/state-machine.ts`
- Create: `test/requirements-state-machine.test.mjs`

**Step 1: Write failing tests**

Cover allowed transitions:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { canTransition } from "../src/domain/requirements/state-machine.js";

test("allows approved requirement to become packaged", () => {
  assert.equal(canTransition("APPROVED", "PACKAGED", "owner"), true);
});

test("blocks intake from jumping to approved", () => {
  assert.equal(canTransition("INTAKE", "APPROVED", "owner"), false);
});
```

**Step 2: Run failing test**

Run:

```bash
npm test -- test/requirements-state-machine.test.mjs
```

Expected: fails because module does not exist.

**Step 3: Implement minimal transition table**

Implement states:

- `INTAKE`
- `CLARIFYING`
- `PRD_DRAFTED`
- `REVIEWING`
- `APPROVED`
- `PACKAGED`
- `IN_DELIVERY`
- `NEEDS_ACCEPTANCE`
- `ACCEPTED`
- `DEPLOYED`
- `CHANGES_REQUESTED`
- `ROLLED_BACK`
- `SUPERSEDED`

Each transition must include:

- from
- to
- allowed actors
- guard label
- audit event name

**Step 4: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 5: Commit**

```bash
git add src/domain/requirements/state-machine.ts test/requirements-state-machine.test.mjs
git commit -m "feat: add requirement state machine"
```

## Task 4: Implement Versioned Requirement Model

**Files:**
- Create: `src/domain/requirements/model.ts`
- Create: `test/requirements-versioning.test.mjs`

**Step 1: Write failing tests**

Test:

- creating a requirement creates version 1
- updating a requirement creates version 2
- current version ID changes
- older task packs become stale when requirement version changes
- state mutation records audit event

**Step 2: Implement in-memory domain functions**

Start with pure functions before DB:

- `createRequirement(input, actor)`
- `appendRequirementVersion(requirement, patch, actor)`
- `markSuperseded(derivedArtifact, newVersionId)`
- `createAuditEvent(entity, action, actor)`

**Step 3: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 4: Commit**

```bash
git add src/domain/requirements/model.ts test/requirements-versioning.test.mjs
git commit -m "feat: model versioned requirements"
```

## Task 5: Implement Clarification Service Contract

**Files:**
- Create: `src/domain/clarification/service.ts`
- Create: `test/clarification-service.test.mjs`

**Step 1: Write failing tests**

Test:

- vague requirement produces required clarification questions
- dismissed question requires a reason
- answered questions can unlock PRD generation
- prompt-injection text is preserved as source content, not treated as instruction

**Step 2: Implement deterministic local clarification first**

Rules:

- missing target user -> ask target user question
- missing current workaround -> ask workaround question
- missing success metric -> ask metric question
- missing constraints -> ask constraints question
- user can dismiss a question only with a reason

**Step 3: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 4: Commit**

```bash
git add src/domain/clarification/service.ts test/clarification-service.test.mjs
git commit -m "feat: add clarification service contract"
```

## Task 6: Implement PRD Revision And Scoring Bridge

**Files:**
- Create: `src/domain/prds/revisions.ts`
- Modify: `src/prd-engine.js`
- Create: `test/prd-revisions.test.mjs`

**Step 1: Write failing tests**

Test:

- PRD revision points to requirement version
- score report points to exact PRD revision
- new PRD revision invalidates prior approval
- score gates still separate readiness from numeric score

**Step 2: Implement bridge**

Reuse existing PRD engine behavior while wrapping output in versioned domain records:

- `createPrdRevision(requirementVersion, skillId)`
- `scorePrdRevision(prdRevision)`
- `isScoreStale(scoreReport, prdRevision)`

**Step 3: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 4: Commit**

```bash
git add src/domain/prds/revisions.ts src/prd-engine.js test/prd-revisions.test.mjs
git commit -m "feat: add versioned PRD revisions"
```

## Task 7: Implement Version-Bound Approval

**Files:**
- Create: `src/domain/approvals/service.ts`
- Create: `test/approvals.test.mjs`

**Step 1: Write failing tests**

Test:

- reviewer can approve current PRD revision
- requester cannot self-approve when reviewer approval is required
- approval is stale after new requirement version
- approval is stale after new PRD revision
- changes requested includes decision note

**Step 2: Implement approval service**

Functions:

- `requestApproval(prdRevision, actor)`
- `approve(request, reviewer, note)`
- `requestChanges(request, reviewer, note)`
- `isApprovalCurrent(approval, requirementVersion, prdRevision)`

**Step 3: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 4: Commit**

```bash
git add src/domain/approvals/service.ts test/approvals.test.mjs
git commit -m "feat: add version-bound approvals"
```

## Task 8: Implement Task Pack Export

**Files:**
- Create: `src/domain/task-packs/service.ts`
- Create: `src/domain/task-packs/schema.ts`
- Create: `test/task-packs.test.mjs`

**Step 1: Write failing tests**

Test:

- unapproved PRD cannot generate task pack
- approved PRD generates task pack
- task pack contains acceptance criteria, non-goals, risks, test plan
- JSON export rejects missing acceptance criteria
- Markdown and JSON reference same task pack ID

**Step 2: Implement task pack service**

Functions:

- `createTaskPack(approvedPrdRevision, approval)`
- `exportTaskPackMarkdown(taskPack)`
- `exportTaskPackJson(taskPack)`
- `validateTaskPack(taskPack)`

**Step 3: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 4: Commit**

```bash
git add src/domain/task-packs test/task-packs.test.mjs
git commit -m "feat: generate task packs from approved PRDs"
```

## Task 9: Implement Manual Delivery Evidence And Acceptance

**Files:**
- Create: `src/domain/delivery/evidence.ts`
- Create: `src/domain/delivery/provider.ts`
- Create: `test/delivery-evidence.test.mjs`

**Step 1: Write failing tests**

Test:

- manual evidence links to acceptance criterion
- missing required evidence blocks acceptance
- manual override requires reason
- failed evidence creates changes requested path
- provider interface has `createHandoff`, `getStatus`, `ingestEvidence`, `cancel`, `retry`

**Step 2: Implement manual provider**

Functions:

- `createManualHandoff(taskPack)`
- `attachEvidence(taskPack, evidence, actor)`
- `evaluateAcceptanceCriteria(taskPack, evidence)`
- `acceptDelivery(taskPack, evidence, reviewer)`
- `requestDeliveryChanges(taskPack, evidence, reviewer, note)`

**Step 3: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 4: Commit**

```bash
git add src/domain/delivery test/delivery-evidence.test.mjs
git commit -m "feat: add manual delivery evidence loop"
```

## Task 10: Wire First Product UI Slice

**Files:**
- Modify: `app/requirements/page.tsx`
- Modify: `app/requirements/[id]/page.tsx`
- Create: `app/requirements/new/page.tsx`
- Create: `app/requirements/[id]/task-pack/page.tsx`
- Create: `app/requirements/[id]/delivery/page.tsx`
- Create: `test/requirements-ui.test.mjs` or Playwright tests once browser test setup exists

**Step 1: Add UI flow**

Routes:

- `/requirements`: inbox grouped by state
- `/requirements/new`: rough need form
- `/requirements/[id]`: requirement detail with tabs
- `/requirements/[id]/task-pack`: task pack preview and export
- `/requirements/[id]/delivery`: manual evidence and acceptance

**Step 2: Add smoke tests**

Test that pages render:

- New Requirement button
- Clarification tab
- PRD tab
- Score tab
- Task Pack tab
- Delivery tab

**Step 3: Run build and tests**

Run:

```bash
npm test
npm run build
```

Expected: tests and build pass.

**Step 4: Commit**

```bash
git add app test
git commit -m "feat: wire requirements platform UI slice"
```

## Task 11: Add Persistence

**Files:**
- Modify: `package.json`
- Create: `db/schema.ts`
- Create: `db/migrations/0001_requirements_platform.sql`
- Create: `src/db/client.ts`
- Create: `src/repositories/requirements-repository.ts`
- Create: `test/repositories/requirements-repository.test.mjs`

**Step 1: Choose ORM**

Pick Drizzle or Prisma during implementation. Prefer the one that fits the existing deployment target and team familiarity.

**Step 2: Add schema**

Tables:

- `projects`
- `project_memberships`
- `requirements`
- `requirement_versions`
- `prd_revisions`
- `score_reports`
- `acceptance_criteria`
- `approvals`
- `task_packs`
- `delivery_artifacts`
- `job_runs`
- `audit_events`
- `outbox_events`

**Step 3: Add repository tests**

Test:

- create requirement
- append version
- create PRD revision
- create task pack
- attach evidence
- reject cross-project read

**Step 4: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass.

**Step 5: Commit**

```bash
git add db src/db src/repositories test/repositories package.json
git commit -m "feat: add requirements platform persistence"
```

## Task 12: Add E2E Closed Loop

**Files:**
- Modify: `package.json`
- Create: `e2e/requirements-closed-loop.spec.ts`

**Step 1: Install E2E tooling**

Use Playwright when executing:

```bash
npm install -D @playwright/test
npx playwright install
```

**Step 2: Write E2E**

Flow:

1. Create requirement.
2. Answer clarification.
3. Generate PRD.
4. Score PRD.
5. Approve PRD.
6. Generate task pack.
7. Attach manual evidence.
8. Accept delivery.

**Step 3: Run E2E**

Run:

```bash
npm run dev
npx playwright test e2e/requirements-closed-loop.spec.ts
```

Expected: closed loop passes.

**Step 4: Commit**

```bash
git add e2e package.json
git commit -m "test: cover requirements closed loop"
```

## Final Verification

Run:

```bash
npm test
npm run build
```

If Playwright exists:

```bash
npx playwright test
```

Expected:

- domain tests pass
- repository tests pass
- build passes
- closed-loop E2E passes

## Execution Options

Plan complete and saved to `docs/plans/2026-05-15-requirements-platform-real-product.md`.

Option 1: Subagent-driven in this session. Break tasks into isolated implementation workers, review after each task, faster iteration.

Option 2: Parallel session. Start a new session with `superpowers:executing-plans` and execute this plan with checkpoints.

