# Requirements Platform Test Plan

Generated: 2026-05-15
Plan: `docs/requirements-platform-autoplan.md`

## Scope

This test plan covers the v1 vertical slice:

```
rough need
  -> AI clarification
  -> scored PRD revision
  -> task pack export
  -> manual delivery evidence
  -> acceptance decision
```

## Domain Unit Tests

### Requirement State Transitions

Cover every allowed transition:

- `INTAKE -> CLARIFYING`
- `CLARIFYING -> PRD_DRAFTED`
- `PRD_DRAFTED -> REVIEWING`
- `REVIEWING -> APPROVED`
- `APPROVED -> PACKAGED`
- `PACKAGED -> IN_DELIVERY`
- `IN_DELIVERY -> NEEDS_ACCEPTANCE`
- `NEEDS_ACCEPTANCE -> ACCEPTED`
- `NEEDS_ACCEPTANCE -> CHANGES_REQUESTED`
- `ACCEPTED -> DEPLOYED`
- active state -> `SUPERSEDED`

Cover forbidden transitions:

- `INTAKE -> APPROVED`
- `PRD_DRAFTED -> PACKAGED`
- `REVIEWING -> PACKAGED`
- `IN_DELIVERY -> DEPLOYED`
- `ACCEPTED -> PRD_DRAFTED`

Each state mutation must assert:

- actor is authorized
- guard condition is met
- audit event is written
- stale version is rejected

### Versioning

Test:

- requirement versions are append-only
- PRD revisions are append-only
- task pack points to exact requirement version and PRD revision
- score report points to exact PRD revision, rubric version, prompt version, and model version
- creating a new requirement version invalidates stale approvals and stale jobs
- stale job result cannot update current state

### Approval

Test:

- reviewer can approve the current PRD revision
- requester cannot self-approve when reviewer approval is required
- approval is invalid after new requirement version
- approval is invalid after new PRD revision
- changes requested records decision note
- approval request cannot be completed twice

### Task Pack Contract

Test:

- approved PRD can generate task pack
- unapproved PRD cannot generate task pack
- task pack includes acceptance criteria, non-goals, risks, test plan, and machine-readable JSON
- JSON schema rejects unknown fields
- JSON schema rejects missing acceptance criteria
- Markdown, JSON, and YAML exports reference the same task pack ID

### Evidence And Acceptance

Test:

- evidence links to one or more acceptance criteria
- accepted delivery requires required criteria to be passed or manually overridden
- missing test report blocks acceptance when criteria require automated evidence
- manual override requires reason
- changes requested reopens the requirement loop with delivery feedback

## Integration Tests

### Tenant And Project Authorization

For every project-scoped resource, test allowed and denied access:

- requirements
- requirement versions
- PRD revisions
- score reports
- score items
- task packs
- delivery handoffs
- delivery artifacts
- approvals
- comments
- audit events

Negative cases:

- user from tenant A cannot read tenant B requirement
- user from same tenant but different project cannot read project resource
- builder cannot edit approval decision
- reviewer cannot mutate generated task pack unless role allows it

### Jobs

Test:

- idempotency key dedupes duplicate jobs
- retry increments attempt count
- cancelled job cannot write result
- superseded job cannot write result
- job target version mismatch is rejected
- audit/outbox event is created exactly once after successful state mutation

### Delivery Provider Contract

For future provider adapters, add contract tests for:

- `createHandoff`
- `getStatus`
- `ingestEvidence`
- `cancel`
- `retry`

Security cases:

- signed webhook accepted
- missing signature rejected
- replayed webhook rejected
- payload for wrong task pack rejected
- provider evidence cannot change requirement state directly

## E2E Tests

### Happy Path

1. Create requirement from rough need.
2. Answer clarification questions.
3. Generate PRD revision.
4. Score PRD.
5. Apply one suggestion.
6. Re-score.
7. Request approval.
8. Approve PRD.
9. Generate task pack.
10. Attach manual PR/test evidence.
11. Accept delivery.

### Delivery Failure Loop

1. Create requirement and task pack.
2. Attach failed test evidence.
3. Request changes.
4. Reopen clarification.
5. Generate new PRD revision.
6. Verify old approval and task pack are stale.

### Authorization

1. Create requirement as tenant A.
2. Attempt to open it as tenant B.
3. Verify response is not found or forbidden.
4. Verify no raw requirement content appears in logs.

## Eval Fixtures

Create fixture sets for:

- one-line vague need
- high-quality requirement
- adversarial prompt injection inside source material
- missing acceptance criteria
- ambiguous constraints
- conflicting stakeholder goals
- delivery failure caused by unclear requirement
- fake test evidence

Required metrics:

- clarification question relevance
- score band agreement with human reviewer
- false-ready rate
- suggestion acceptance rate
- delivery failure attribution accuracy

## Minimum Ship Gate

Before beta:

- all domain and integration tests pass
- all E2E happy path tests pass
- tenant isolation negative tests pass
- prompt-injection evals pass
- task pack schema is versioned
- evidence-to-criteria mapping is covered by tests

