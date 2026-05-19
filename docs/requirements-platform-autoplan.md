<!-- /autoplan restore point: new plan file created 2026-05-15 -->

# Requirements Platform Autoplan

Generated: 2026-05-15
Branch: `main`
Repo state: no commits yet, existing runnable PRD scoring demo present
Status: `APPROVED_FOR_REAL_PRODUCT_BUILD`

## Source Request

User wants to build a requirements platform, using the provided diagram as the final goal.

## User Confirmations

Confirmed on 2026-05-15:

| Question | Decision |
|---|---|
| Alpha user | Business/product owner working with AI builders. |
| Next build | Real product site, not a static clickable prototype. |
| Internal AI Coding Loop API | Not available yet. V1 uses task pack export and manual delivery evidence. |

Implementation implication: build the real app foundation first, but keep the first release as one thin closed-loop product slice. Do not spend v1 effort on deep Coding Loop adapters.

The diagram describes a closed loop:

```
Business team / product team
  -> submit business needs, goals, constraints
  -> requirements platform as the middle hub
  -> AI-assisted requirement understanding, PRD generation, analysis, versioning, knowledge reuse
  -> choose delivery path:
       A. internal vibe coding / local tools
       B. external AI Coding Loop
  -> code generation, build, test, evaluation, feedback, iteration
  -> deploy, monitor, rollback
  -> delivery result accepted by business team
```

The strategic upgrade from the existing plan is clear: this is no longer only an AI PRD generator. It is a requirements-to-delivery operating system.

## Current Codebase Baseline

The repo already contains a working browser demo:

- `index.html`: static app shell for guided PRD intake, skill selection, PRD output, and scoring.
- `styles.css`: responsive workspace styling.
- `src/app.js`: frontend state and API calls.
- `src/prd-engine.js`: deterministic PRD generation, scoring gates, suggestions, Markdown export.
- `src/seed-data.js`: curated non-executable skill seed data and scoring gates.
- `src/openai-client.js`: OpenAI Responses API structured output client.
- `server.mjs`: static server plus `/api/generate-prd` and `/api/score-prd`.
- `test/*.mjs`: node:test coverage for localization, server API, OpenAI client, and PRD engine.
- `docs/ai-prd-platform-autoplan.md`: already-approved plan for the PRD scoring MVP.

Baseline verification on 2026-05-15:

```
npm test
14 tests passed
```

## Plan Summary

Build the platform in three product layers, but ship v1 as one thin vertical slice.

Layer 1 is the existing PRD quality MVP: guided intake, curated skills, generated PRD, score report, suggested revisions, export.

Layer 2 is the requirements hub: projects, requirement records, multi-turn clarification, source material uploads, PRD versioning, knowledge base reuse, team roles, approval gates, audit trail, and traceability from need to PRD to delivery artifact.

Layer 3 is the delivery loop: convert approved requirements into coding-agent-ready task packs, send them into a controlled AI Coding Loop or internal vibe-coding path, collect build/test/evaluation results, and close the loop with acceptance, deployment, monitoring, and rollback evidence.

The v1 product should not try to replace Jira, Productboard, Linear, CI/CD, and coding agents at once. It should own the missing middle: turning vague business intent into versioned, testable, auditable requirements that downstream tools can execute.

V1 cut:

```
rough need
  -> AI clarification
  -> scored PRD revision
  -> task pack export
  -> manual delivery evidence
  -> acceptance decision
```

Everything outside that loop is either prototype-only or beta.

## Premise Gate

These premises need user confirmation before implementation:

| Premise | Review | Recommended Decision |
|---|---|---|
| The primary wedge is "requirements quality and handoff readiness", not generic project management. | Strong. Existing tools already own backlog and roadmap. The gap is structured requirement understanding plus AI-executable handoff. | Proceed. |
| The platform should support both human-readable PRDs and machine-readable delivery packs. | Strong. The diagram explicitly asks for AI-friendly JSON/YAML/MD and Coding Loop handoff. | Proceed. |
| AI Coding Loop should be integrated as a controlled downstream workflow, not embedded as arbitrary code execution in the requirements platform. | Strong. Keeps requirements governance separate from risky execution infrastructure. | Proceed. |
| Requirement acceptance and deployment evidence matter as much as PRD generation. | Strong. The diagram's goal is closed-loop delivery, not document output. | Proceed. |
| The first real product user is a product/business owner working with AI builders, not a large enterprise PMO. | Reasonable. It gives the alpha a narrow, testable workflow. | Confirm. |

Premise recommendation: build a requirements-to-delivery hub for AI builders and small product teams first. Do not build a full enterprise requirements management suite in the first pass.

## Product Definition

### Target Users

Primary alpha user:

- A founder, product owner, or business owner who has a business requirement and wants a reliable path to shipped software using AI builders or coding agents.

Secondary alpha user:

- An AI builder who receives messy requirements and needs the platform to clarify, structure, score, and package them for implementation.

Later team users:

- Product managers, consultants, software agencies, and enterprise delivery teams that need requirement traceability, approvals, and audit trails.

### Core Job

"Take a rough business need, ask the missing questions, turn it into an implementation-ready requirement pack, route it to the right delivery loop, verify the result, and preserve evidence from request to launch."

### Success Criteria

The platform is working only if these numbers move:

- 70% of generated requirements reach "handoff ready" after one revision loop.
- 60% of users accept or edit at least one AI-suggested clarification.
- 50% of approved PRDs produce an implementation task pack.
- 40% of task packs lead to a returned build/test/evaluation artifact.
- 80% of accepted deliveries have a traceable link back to requirement version, test evidence, and deployment state.
- Median time from rough need to implementation-ready pack drops from days to under 2 hours for alpha users.

## 12-Month Dream State

```
CURRENT STATE                 THIS PLAN                          12-MONTH IDEAL
PRD scoring demo        ->    Requirements hub + handoff     ->   Requirement OS
Single PRD draft              Versioned needs and PRDs            Traceability graph
Local scoring gates           AI clarification loop               AI delivery routing
Markdown export               Coding-agent task packs             Test/deploy evidence
No delivery feedback          Acceptance and rollback state        Continuous improvement
```

The dream state is a closed-loop requirements system. The document is not the deliverable. The shipped, verified result is.

## Implementation Alternatives

| Approach | Summary | Effort | Risk | Pros | Cons | Decision |
|---|---|---:|---:|---|---|---|
| A. Expand current static demo | Add screens to the vanilla app for requirement records and task packs. | S | Med | Fast visual progress, reuses current code. | Hits limits fast: auth, storage, jobs, audit, integrations. | Use only for clickable prototype. |
| B. Build a proper requirements hub on app stack | Next.js/TypeScript app with Postgres, auth, background jobs, versioned domain model, and export/integration adapters. | M | Med | Correct foundation for traceability, permissions, jobs, and future integrations. | More upfront work than static demo. | Accepted for product build. |
| C. Full Jira/Productboard replacement | Roadmaps, backlog, sprint planning, analytics, enterprise permissions, full admin and integration marketplace. | XL | High | Big platform story. | Too broad. Competes head-on with mature tools before wedge is proven. | Rejected for v1. |
| D. Full autonomous coding runtime | Requirements platform directly executes coding agents and deploys apps. | XL | High | Strong demo. | Security, sandboxing, infra, CI/CD, secrets, repo access, and failure recovery explode scope. | Defer. Integrate externally first. |

Recommendation: choose B for the real product and A only for a near-term prototype. The product must own requirement truth, not agent execution.

## Accepted Product Scope

### Layer 1: PRD Quality MVP

Keep and harden the existing loop:

- Guided intake.
- Curated non-executable skills.
- Structured PRD generation.
- Requirement quality score.
- Revision suggestions.
- Markdown and JSON export.
- GPT-backed generation and scoring with deterministic fallback.

### Layer 2: Requirements Hub

V1 adds only the minimum hub needed for the closed loop:

- Project workspace.
- Requirement record lifecycle: `INTAKE`, `CLARIFYING`, `PRD_DRAFTED`, `REVIEWING`, `APPROVED`, `PACKAGED`, `IN_DELIVERY`, `NEEDS_ACCEPTANCE`, `ACCEPTED`, `DEPLOYED`, `CHANGES_REQUESTED`, `ROLLED_BACK`.
- Multi-turn AI clarification assistant.
- Source material support: pasted text and explicit external links only.
- Requirement versioning.
- PRD versioning.
- Requirement-to-PRD traceability.
- Roles: owner, reviewer, builder, admin.
- Version-bound approval gate.
- Audit events for every state change.

Deferred from v1:

- Knowledge base.
- Case library.
- Template library.
- Admin rubric UI.
- Dashboard analytics.
- Deep tracker replacement UI.

### Layer 3: Delivery Loop Handoff

V1 adds:

- Delivery path selection:
  - Manual engineering handoff in v1.
  - Internal autonomous development / vibe coding as a labeled future path.
  - External AI Coding Loop as a labeled future path.
- Task pack generation:
  - Markdown spec.
  - JSON/YAML structured contract.
  - Acceptance criteria.
  - Edge cases.
  - Test plan.
  - Files/modules expected to change when known.
  - Risk checklist.
- Manual build result ingestion:
  - PR link or repository link.
  - Test report.
  - Deployment artifact.
  - Evaluation result.
  - Human acceptance status.
- Feedback loop:
  - Requirement changed after build.
  - Score changed after clarification.
  - Delivery failed because requirement was ambiguous.
  - Suggested clarification questions from delivery failure.

Deferred from v1:

- Deep external AI Coding Loop adapters.
- Webhook ingestion.
- Automatic deployment monitoring.
- Rollback automation.

## NOT in Scope

| Item | Rationale |
|---|---|
| Full Jira replacement | Too broad. Keep integrations/export first. |
| Public skill marketplace | Not required to validate requirements hub value. |
| Arbitrary user-uploaded executable skills | Security and supply-chain risk. |
| Direct autonomous production deployment from v1 | Keep deployment evidence, not production authority, in the requirements platform. |
| Full enterprise PMO requirements suite | Approval and audit basics first. |
| Real-time collaborative editing | Useful later, not needed for first closed-loop validation. |
| Full binary file knowledge base | Start with pasted text and structured links. File upload follows data policy. |
| Custom organization rubrics | Global rubric first, org rubric after repeated demand. |
| Knowledge/case/template library | Useful, but not needed for the first closed-loop proof. |
| Delivery dashboards | Manual evidence and acceptance first. Dashboards follow repeated usage. |

## Product Model

### Requirement Record

Each requirement record includes:

- Project ID.
- Title.
- Business scenario.
- Requester.
- Target user.
- Current workaround.
- Desired outcome.
- Constraints.
- Success metrics.
- Priority and urgency.
- Source material references.
- Clarification questions and answers.
- Linked PRD revisions.
- Linked task packs.
- Linked delivery artifacts.
- State.
- Owner.
- Reviewers.
- Audit events.

### Acceptance Criterion

Each acceptance criterion includes:

- Requirement version ID.
- PRD revision ID.
- Task pack ID when packaged.
- Criterion text.
- Testability type: automated, manual, evidence-only, unknown.
- Required evidence type.
- Status: `unverified`, `passed`, `failed`, `not_tested`, `manual_override`.
- Linked evidence items.

### PRD Revision

Each PRD revision includes:

- Requirement record ID.
- Revision number.
- Skill versions used.
- Rubric version used.
- Prompt version used.
- Model/provider metadata.
- Markdown body.
- Structured JSON body.
- Quality score.
- Readiness gates.
- Evidence snippets.
- Open questions.
- Changed-from previous revision summary.

### Task Pack

Each task pack includes:

- Requirement version.
- PRD revision.
- Delivery path.
- Implementation summary.
- User stories.
- Acceptance criteria.
- Non-goals.
- Suggested technical decomposition.
- Test plan.
- Risk checklist.
- Data/API assumptions.
- Machine-readable schema.
- Export format: Markdown, JSON, YAML.

### Delivery Artifact

Each delivery artifact includes:

- Task pack ID.
- Acceptance criterion IDs when applicable.
- Delivery provider: manual, internal coding, external AI Coding Loop.
- Repository or PR URL.
- Build status.
- Test status.
- Evaluation report.
- Deployment state.
- Monitor/rollback notes.
- Acceptance decision.
- Returned feedback.

### Approval

Each approval includes:

- Requirement version ID.
- PRD revision ID.
- Requested by.
- Reviewer.
- Decision: `approved`, `changes_requested`, `rejected`.
- Decision note.
- Decided at.
- Invalidated by newer version ID when stale.

Approvals are version-bound. A new requirement version or PRD revision invalidates prior approval for delivery packaging.

## User Journey

1. Business owner creates a requirement.
2. Platform asks structured clarification questions.
3. AI assistant analyzes the requirement for ambiguity, missing constraints, dependencies, and risk.
4. Platform generates PRD v1.
5. User reviews score and readiness gates.
6. User accepts suggestions, answers follow-up questions, or marks findings irrelevant.
7. Platform generates PRD v2 and task pack v1.
8. User selects delivery path.
9. Platform exports or sends task pack to the selected delivery loop.
10. Delivery loop returns build/test/evaluation evidence.
11. Platform compares evidence against acceptance criteria.
12. Business owner accepts, requests changes, or sends requirement back to clarification.
13. Deployment evidence and rollback status close the loop.

## Information Architecture

```
Requirements Platform
  |
  +-- Inbox
  |    +-- New requirement
  |    +-- Needs clarification
  |    +-- Awaiting review
  |
  +-- Requirements
  |    +-- Requirement detail
  |         +-- Intake
  |         +-- Clarification
  |         +-- PRD
  |         +-- Score
  |         +-- Task Pack
  |         +-- Delivery
  |         +-- Activity
  |
  +-- Delivery
  |    +-- Pending handoff
  |    +-- In progress
  |    +-- Needs acceptance
  |    +-- Deployed
  |
  +-- Settings
       +-- Roles
       +-- Audit
       +-- Skills and rubrics deferred to seed/config in v1
```

First screen should be the requirements inbox, not a marketing page. The user is there to move work from vague to shippable.

## UI Principles

- Operational product, not landing page.
- Dense but calm workspace.
- Left navigation for Inbox, Requirements, Delivery, and Settings. Knowledge and full Admin are beta surfaces.
- Requirement detail uses persistent top state bar.
- Main content has tabs for Intake, Clarification, PRD, Score, Task Pack, Delivery, Activity.
- Desktop: PRD and score can be side-by-side after first score.
- Mobile: read/review/approve only. Long-form editing is desktop-first.
- All AI output must show evidence and next action, not just prose.
- Every state has a clear owner and next step.

## Interaction States

| Feature | Loading | Empty | Error | Success | Partial |
|---|---|---|---|---|---|
| Requirement inbox | Skeleton rows | Create first requirement | Retry load | Requirement list | Some filters empty |
| Clarification | AI thinking | No questions yet | Retry analysis | Questions ready | Some answers missing |
| PRD generation | Job progress | No PRD yet | Retry generation | PRD ready | Validation gaps |
| Scoring | Score in progress | No score yet | Retry scoring | Score report | Some evidence weak |
| Task pack | Packaging | No approved PRD | Retry package | Pack ready | Missing assumptions |
| Delivery handoff | Sending | No task pack | Retry send | Handoff accepted | Provider pending |
| Evidence ingestion | Syncing | No evidence yet | Retry import | Evidence linked | Missing test report |
| Acceptance | Waiting | No reviewer | Request review | Accepted | Changes requested |

## Architecture

### Proposed Stack

- Next.js + TypeScript for app and API routes.
- Postgres for requirements, PRDs, versions, scores, task packs, delivery artifacts, audit.
- Drizzle or Prisma for typed database access.
- Inngest or Trigger.dev for LLM generation, scoring, packaging, and delivery sync jobs.
- Auth provider with organization/tenant support.
- Object storage deferred until uploads/export artifacts require it.
- LLM provider interface wrapping OpenAI-compatible Responses API first.
- Integration adapters for GitHub, Linear/Jira, and external AI Coding Loop later.

### System Architecture

```
Browser
  |
  v
Next.js App
  |-- Auth/session boundary
  |-- Requirement inbox
  |-- Requirement detail workspace
  |-- PRD editor and score report
  |-- Delivery evidence dashboard
  |
  v
API Layer
  |-- RequirementController
  |-- ClarificationController
  |-- PrdController
  |-- ScoringController
  |-- TaskPackController
  |-- DeliveryController
  |
  v
Domain Services
  |-- RequirementService
  |-- ClarificationService
  |-- SkillCatalogService
  |-- PrdGenerationService
  |-- RubricScoringService
  |-- TaskPackService
  |-- DeliveryHandoffService
  |-- EvidenceIngestionService
  |-- AuditService
  |
  +--> Queue Worker
  |      |-- clarify_requirement
  |      |-- generate_prd
  |      |-- score_prd
  |      |-- package_task
  |      |-- sync_delivery_evidence
  |
  +--> Postgres
  +--> LLM Provider
  +--> Integration Adapters
```

### State Machine

```
INTAKE
  -> CLARIFYING
  -> PRD_DRAFTED
  -> REVIEWING
  -> APPROVED
  -> PACKAGED
  -> IN_DELIVERY
  -> NEEDS_ACCEPTANCE
  -> ACCEPTED
  -> DEPLOYED

Failure and loop states:
  CLARIFICATION_FAILED -> retry or manual questions
  GENERATION_FAILED -> retry or edit input
  VALIDATION_FAILED -> repair PRD
  SCORING_FAILED -> retry scoring
  PACKAGE_FAILED -> retry task packaging
  HANDOFF_FAILED -> choose another delivery path
  DELIVERY_FAILED -> capture feedback and reopen clarification
  CHANGES_REQUESTED -> revise PRD or task pack
  ROLLED_BACK -> reopen requirement or mark closed
  SUPERSEDED -> old job result ignored
```

### Transition Matrix

| From | To | Actor | Guard | Side Effect |
|---|---|---|---|---|
| `INTAKE` | `CLARIFYING` | owner | rough need saved | enqueue clarification job |
| `CLARIFYING` | `PRD_DRAFTED` | owner or AI job | required questions answered or dismissed | create requirement version and PRD revision |
| `PRD_DRAFTED` | `REVIEWING` | owner | score report exists | create approval request |
| `REVIEWING` | `APPROVED` | reviewer | version-bound approval passed | unlock task packaging |
| `APPROVED` | `PACKAGED` | owner | task pack generated from approved PRD revision | create task pack version |
| `PACKAGED` | `IN_DELIVERY` | owner or builder | delivery path selected | create handoff record |
| `IN_DELIVERY` | `NEEDS_ACCEPTANCE` | builder | evidence attached | notify reviewer |
| `NEEDS_ACCEPTANCE` | `ACCEPTED` | requester or reviewer | required evidence linked to criteria | record acceptance decision |
| `NEEDS_ACCEPTANCE` | `CHANGES_REQUESTED` | requester or reviewer | failed or insufficient evidence | reopen requirement with feedback |
| `ACCEPTED` | `DEPLOYED` | owner or builder | deployment evidence attached | close delivery loop |
| any active state | `SUPERSEDED` | system | newer version created | ignore stale jobs and stale approvals |

Forbidden transitions get explicit tests. No state mutation happens without an audit event in the same transaction.

## Data Model

Core tables:

- `tenants`
- `users`
- `memberships`
- `projects`
- `project_memberships`
- `project_roles`
- `requirements`
- `requirement_versions`
- `clarification_threads`
- `clarification_questions`
- `source_materials`
- `skills`
- `skill_versions`
- `rubrics`
- `rubric_versions`
- `prompt_versions`
- `prds`
- `prd_revisions`
- `score_reports`
- `score_items`
- `task_packs`
- `acceptance_criteria`
- `evidence_links`
- `approvals`
- `approval_requests`
- `comments`
- `decision_records`
- `delivery_handoffs`
- `delivery_artifacts`
- `job_runs`
- `llm_requests`
- `outbox_events`
- `audit_events`

Rules:

- Requirement versions are append-only.
- `requirements.current_version_id` points at the latest accepted draft state.
- `requirements.state` is the current workflow state.
- Requirement writes use optimistic concurrency.
- PRD revisions are append-only.
- Task packs point to exact PRD revision and requirement version.
- Delivery artifacts point to exact task pack.
- Delivery evidence links to individual acceptance criteria when possible.
- Score reports point to exact PRD revision, rubric version, prompt version, and model version.
- AI-generated suggestions are not silently applied. User action or explicit auto-policy is recorded.
- Jobs can only update the version they started from. Newer versions mark old jobs as superseded.
- `job_runs` includes `idempotency_key`, `target_entity_type`, `target_entity_id`, `target_version_id`, `attempt`, `status`, and `locked_at`.
- Integration and audit side effects use an outbox table to avoid losing events between DB commit and external calls.

## Delivery Provider Contract

V1 ships manual evidence first, but the provider boundary is defined now so later Coding Loop integration does not reshape the domain model.

```ts
interface DeliveryProvider {
  createHandoff(taskPack: TaskPack): Promise<HandoffReceipt>;
  getStatus(handoffId: string): Promise<DeliveryStatus>;
  ingestEvidence(payload: SignedEvidencePayload): Promise<DeliveryArtifact[]>;
  cancel(handoffId: string): Promise<void>;
  retry(handoffId: string): Promise<HandoffReceipt>;
}
```

Provider requirements:

- Every external request has an idempotency key.
- Webhook payloads are signed.
- Replay attempts are rejected.
- Evidence is mapped to acceptance criteria, not only attached to the task pack.
- Provider failures never mutate requirement state without an audit event.

## Security & Governance

| Threat | Control |
|---|---|
| Cross-tenant requirement leakage | Tenant-aware data-access boundary and negative authorization tests. |
| Prompt injection from source material | Treat all user content as data, not instructions. Use structured output validation. |
| Unsafe coding-loop execution | Requirements platform exports controlled task packs; execution happens in isolated downstream systems. |
| Stale AI output applied to newer requirement | Version IDs and superseded job checks. |
| Untrusted custom skills | Curated, admin-reviewed, non-executable skills in v1. |
| Sensitive product strategy in logs | No raw requirement/PRD content in application logs by default. |
| Unauthorized delivery artifact access | Require project membership checks for PR links, exports, and evidence views. |
| Score manipulation | Store evidence, rubric version, model version, prompt version, and audit trail. |
| Webhook replay or forged evidence | Signed payloads, replay protection, idempotency keys, and source verification. |

## Error & Rescue Registry

| Flow | Trigger | Error Name | Rescued | Action | User Sees |
|---|---|---|---|---|---|
| Clarification | LLM timeout | `ClarificationTimeoutError` | Yes | Retry with preserved intake | "Clarification timed out. Retry." |
| Clarification | Vague input | `InsufficientRequirementContext` | Yes | Ask required questions | "More context needed." |
| PRD generation | Invalid structured output | `PrdValidationError` | Yes | Repair once, then show gaps | "Draft needs repair." |
| Scoring | Missing critical section | `CriticalRubricGapError` | Yes | Cap score and list gap | Score report with blocker. |
| Task packaging | PRD not approved | `UnapprovedPrdError` | Yes | Block task pack | "Approve PRD first." |
| Handoff | Provider unavailable | `DeliveryProviderUnavailable` | Yes | Retry or export manually | "Handoff delayed." |
| Evidence sync | Test report missing | `MissingDeliveryEvidence` | Yes | Request upload/link | "Evidence incomplete." |
| Acceptance | Requirement version changed | `StaleAcceptanceError` | Yes | Re-review latest version | "This review is stale." |

## Failure Modes Registry

| Codepath | Failure Mode | Rescued | Test | User Sees | Logged | Critical Gap |
|---|---|---|---|---|---|---|
| Requirement intake | User submits one vague sentence | Yes | Required | Clarification required | Yes | No |
| Clarification | AI asks irrelevant questions | Yes | Required eval | User can dismiss and explain | Yes | No |
| PRD generation | Missing constraints or non-goals | Yes | Required | Score cap and suggestions | Yes | No |
| Scoring | LLM judge over-scores weak PRD | Yes | Required eval | Deterministic gate overrides | Yes | Yes |
| Task pack | Acceptance criteria not testable | Yes | Required | Packaging blocker | Yes | Yes |
| Delivery | External coding loop returns no tests | Yes | Required | Acceptance blocked | Yes | Yes |
| Versioning | Old score appears on new PRD | Yes | Required | Stale score warning | Yes | Yes |
| Auth | User opens another tenant's requirement | Yes | Required integration | Not found or forbidden | Yes | Yes |
| Audit | State changes without event | No | Required | Internal alert | Yes | Yes |

## Test Review

### Test Diagram

```
NEW UX FLOWS
  Requirement inbox
    -> create requirement
    -> filter by state
    -> open requirement detail

  Clarification
    -> submit rough need
    -> receive AI questions
    -> answer required questions
    -> dismiss irrelevant question with reason

  PRD and scoring
    -> generate PRD
    -> score PRD
    -> apply suggestion
    -> rescore

  Task pack
    -> approve PRD
    -> generate task pack
    -> export Markdown/JSON/YAML

  Delivery loop
    -> select delivery path
    -> attach PR/build/test evidence
    -> accept or request changes

NEW DATA FLOWS
  requirement_version -> clarification_questions
  requirement_version -> prd_revision
  prd_revision -> score_report
  prd_revision -> task_pack
  task_pack -> delivery_handoff -> delivery_artifact

NEW CODEPATHS
  requirement state transition guard
  clarification prompt assembly
  PRD validation
  readiness gate scoring
  task pack packaging
  delivery evidence ingestion
  audit event creation
  tenant access boundary
```

Required tests:

- Unit tests for requirement state transitions.
- Unit tests for PRD readiness gates and score caps.
- Unit tests for task pack generation from an approved PRD.
- Unit tests for stale job rejection.
- Integration tests for tenant/project authorization across requirements, PRDs, scores, task packs, and delivery artifacts.
- Integration tests for job idempotency, retry, cancellation, and superseded results.
- E2E: create requirement -> clarify -> generate PRD -> score -> revise -> approve -> task pack -> attach delivery evidence -> accept.
- E2E: delivery fails -> reopen clarification -> generate new PRD version.
- Eval fixtures for vague, high-quality, adversarial, and delivery-failure requirements.

Test plan artifact:

`docs/requirements-platform-test-plan.md`

## Performance

Targets:

- Requirement inbox initial load: under 500 ms for first 100 records.
- Requirement detail load: under 800 ms for normal PRD and score report.
- Clarification/generation/scoring job enqueue: under 2 seconds.
- Score report render: under 800 ms for 100 score items.
- Delivery evidence sync: background job, no blocking UI wait.

Risks:

- Long source material can inflate LLM cost and latency. Add max length, chunking later, and user-visible truncation warnings.
- Score evidence can get large. Limit evidence snippets to 3 per score item.
- Requirement history can grow quickly. Paginate versions and activity.
- Delivery integration polling can become noisy. Use backoff and webhook adapters where available.

## Observability

Events:

- `requirement_created`
- `clarification_started`
- `clarification_question_answered`
- `prd_generated`
- `prd_scored`
- `suggestion_accepted`
- `prd_approved`
- `task_pack_generated`
- `delivery_handoff_started`
- `delivery_evidence_attached`
- `delivery_accepted`
- `delivery_reopened`
- `deployment_recorded`
- `rollback_recorded`

Dashboards:

- Time from requirement creation to approved PRD.
- Time from approved PRD to task pack.
- Time from task pack to accepted delivery.
- Score improvement after clarification.
- Top blocker categories.
- Delivery failures caused by ambiguous requirements.

## Rollout Plan

Phase 0: Convert current demo into product-shaped prototype.

- Add requirement inbox and requirement detail mock data.
- Add task pack preview.
- Add delivery status panel.
- Keep local storage or in-memory state only if the goal is demo.

Phase 1: Build the thin closed-loop foundation.

- Auth and tenant model.
- Postgres schema.
- Requirement records and versions.
- PRD revisions and scoring reports.
- Task pack export.
- Manual evidence.
- Acceptance decision.
- Audit events.

Phase 2: Add stronger AI clarification and task packaging.

- Clarification service.
- Prompt and skill versioning.
- Task pack service.
- Markdown/JSON/YAML exports.

Phase 3: Add delivery evidence loop depth.

- Manual evidence entry first.
- PR/build/test/deploy URL fields.
- Acceptance state.
- Change-request loop.

Phase 4: Add integrations.

- GitHub PR/test evidence.
- Linear/Jira export.
- External AI Coding Loop adapter.
- Webhook-based evidence ingestion.

## CEO Review

### Premise Challenge

The dangerous assumption is that users want a new "requirements platform." They probably do not. They want fewer failed handoffs, less rework, and faster path from business need to shipped outcome.

So the wedge cannot be generic requirements management. Productboard, Jira Product Discovery, Linear, Aha, and docs already exist. The wedge is AI-native handoff readiness and closed-loop evidence.

The second dangerous assumption is that AI Coding Loop integration is the product. It is not. The platform should create the artifact that makes coding loops reliable. Execution can live downstream until demand proves deeper integration is worth the blast radius.

### Existing Code Leverage Map

| Sub-problem | Existing Code | Leverage |
|---|---|---|
| Guided intake | `index.html`, `src/app.js` | Reuse patterns, expand fields into requirement record. |
| Curated skills | `src/seed-data.js` | Extend skill schema, keep non-executable boundary. |
| PRD generation | `src/prd-engine.js`, `src/openai-client.js` | Reuse local/GPT generation contract. |
| Scoring | `src/prd-engine.js` | Expand from simple gates to versioned rubric. |
| Export | `src/app.js` | Extend Markdown export to JSON/YAML task packs. |
| API server | `server.mjs` | Useful only for demo. Real product needs app stack. |
| Tests | `test/*.mjs` | Keep pure-domain test style for new services. |

### Scope Decision

Build requirements hub before deep delivery automation.

Reason: without high-quality, versioned, accepted requirements, coding automation produces faster ambiguity. The thing to fix first is the requirement artifact.

### NOT in Scope

Deferred items:

- Full autonomous deployment authority.
- Custom executable skills.
- Full Jira/Productboard replacement.
- Public marketplace.
- Enterprise PMO reporting.

These are outside the blast radius of the first product loop.

## Design Review

Design score: 8/10 after this plan.

Strong points:

- The diagram has a clear three-party mental model: demander, requirements hub, coding loop.
- The bottom goal bar gives the right product promise: faster response, shorter delivery cycle, quality guarantee, lower cost, higher business value.
- The platform middle column is the correct first viewport signal.

Design gaps to resolve before implementation:

- The diagram is process architecture, not an app UI. It does not define the actual first screen.
- "AI assistant" must become concrete UI: questions, evidence, confidence, source references, next actions.
- Delivery status needs owner, state, timestamp, and evidence, otherwise it becomes decorative.
- Mobile should not attempt full PRD authoring.

Recommended first screen:

```
Left nav: Inbox / Requirements / Knowledge / Delivery / Admin
Main: Requirements inbox grouped by state
Right rail: selected requirement summary, blockers, next action
Primary action: New Requirement
```

## Eng Review

Engineering score: 8/10.

The architecture is feasible if implemented as a real app, not stretched inside the current static demo.

### Architecture Issues

| Severity | Issue | Decision |
|---|---|---|
| P1 | Static app cannot support tenant isolation, audit, jobs, or traceability. | Use current app as prototype only; real product needs DB-backed stack. |
| P1 | Requirements, PRDs, task packs, and delivery artifacts need immutable version links. | Version all output-affecting entities. |
| P1 | Delivery evidence can be spoofed if treated as plain text. | Store source, timestamp, actor, and verification state. |
| P1 | AI clarification can ask irrelevant questions and waste user time. | Let user dismiss with reason and use eval fixtures. |
| P1 | External coding-loop integration can leak secrets or execute unsafe actions. | Export controlled task packs first; deeper integration later. |
| P1 | Score can become trusted too early. | Keep gates, evidence, and human acceptance visible. |
| P2 | Building all integrations early creates support burden. | Manual evidence and export first. |

### Architecture Diagram

```
Requirement
  |
  +--> RequirementVersion
          |
          +--> ClarificationThread
          |
          +--> PrdRevision
                  |
                  +--> ScoreReport
                  |
                  +--> TaskPack
                          |
                          +--> DeliveryHandoff
                                  |
                                  +--> DeliveryArtifact
                                  +--> AcceptanceDecision
```

### Test Plan Artifact

The test plan must be written when implementation starts:

`~/.gstack/projects/datadig/main-requirements-platform-test-plan-20260515.md`

Minimum implementation gate:

- Domain tests for versioning and state transitions.
- Integration tests for auth boundary.
- E2E for the full closed loop.
- Eval fixtures for clarification and scoring.

## Cross-Phase Themes

1. The product is not "write PRD." The product is "reduce failed handoffs."
2. Versioning is the backbone. Without exact version links, closed loop is theater.
3. Delivery evidence is the differentiator. Existing PRD tools stop at docs.
4. Keep execution downstream first. Requirements governance and code execution have different risk profiles.
5. The first app screen must be operational. Requirements inbox, not a landing page.

## Decision Audit Trail

| # | Phase | Decision | Classification | Principle | Rationale | Rejected |
|---|---|---|---|---|---|---|
| 1 | CEO | Upgrade positioning from PRD generator to requirements-to-delivery hub | Auto | Completeness | Matches diagram and creates stronger differentiation. | PRD-only product |
| 2 | CEO | Keep AI Coding Loop downstream for v1 | Auto | Pragmatic | Captures delivery loop without owning unsafe execution infrastructure. | Embedded autonomous runtime |
| 3 | CEO | Own requirements truth and handoff readiness | Auto | Explicit over clever | Clear wedge against Jira/Productboard-style backlog tools. | Generic project management |
| 4 | Design | First screen is requirements inbox | Auto | Explicit over clever | User's job is moving needs through states. | Marketing dashboard |
| 5 | Design | Requirement detail uses state bar and tabs | Auto | Completeness | Makes intake, PRD, score, task pack, delivery, and activity visible. | One long document page |
| 6 | Eng | Version requirements, PRDs, score reports, task packs, and delivery artifacts | Auto | Completeness | Closed-loop traceability depends on immutable links. | Mutable current-state records only |
| 7 | Eng | Build real product stack next; keep static demo as legacy reference only | User decision | Pragmatic | User chose real product site, and the platform needs DB/auth/jobs/versioning. | Expand static demo as main path |
| 8 | Eng | Start delivery loop with manual evidence and export | Auto | Boil lakes | Validates closed loop before costly integrations. | Build all integrations first |

## User Challenges

### Challenge 1: Do not build a full Jira/Productboard replacement first

You said: build a requirements platform.

Recommendation: build a requirements-to-delivery hub, not a general project management system.

Why: project management tools already own backlog, roadmap, sprint, and execution tracking. The missing middle is requirement clarity, AI-executable handoff, and delivery evidence.

What context may be missing: if your buyers explicitly demand Jira replacement, this plan is too narrow.

If this recommendation is wrong: the product may feel like an overlay instead of a full system.

### Challenge 2: Do not embed unrestricted AI coding execution in v1

You said: choose Coding Loop automated generation.

Recommendation: export/send controlled task packs first, then ingest evidence. Do not let the requirements platform execute arbitrary coding actions in v1.

Why: repo access, secrets, CI/CD, deployment, rollback, sandboxing, and supply-chain risks are a different product surface.

What context may be missing: if your company already has a safe internal Coding Loop platform, a deeper adapter may be safe earlier.

If this recommendation is wrong: handoff may feel less magical in the first release.

## Taste Decisions

### Choice 1: Prototype path

Decision: skip prototype-only extension and build the real product stack next.

Rejected alternative: first add a clickable prototype layer to the current static app, then migrate.

Impact: this avoids throwaway architecture for tenant isolation, audit, jobs, versioning, and delivery evidence. The current static demo remains useful as behavior reference, not as the product foundation.

### Choice 2: Delivery integration timing

Decision: manual evidence + export first, GitHub/Linear/Jira/external Coding Loop adapters later.

Alternative: build one deep integration first.

Impact: no internal AI Coding Loop API exists yet, so manual evidence validates the loop with less infra. A deep integration can follow once the provider contract is proven.

## Review Scores

| Review | Score | Summary |
|---|---:|---|
| CEO | 8/10 | Strong if positioned as handoff-readiness and delivery evidence, weak if it becomes generic PM tooling. |
| Design | 8/10 | Screenshot gives strong process model; app UI still needs concrete inbox/detail workflows. |
| Eng | 8/10 | Feasible with DB/auth/jobs/versioning. Static app is only suitable for prototype. |

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|---|---|---|---:|---|---|
| CEO Review | `/autoplan` | Scope & strategy | 1 | issues_open | 2 user challenges: avoid Jira replacement, avoid unrestricted coding runtime |
| Design Review | `/autoplan` | UI/UX gaps | 1 | issues_open | Need concrete inbox/detail UI, not just process diagram |
| Eng Review | `/autoplan` | Architecture & tests | 1 | issues_open | Requires DB/auth/jobs/versioning for real product |
| Codex Review | `codex exec` | Independent 2nd opinion | 1 | issues_open | Scope narrowed, project model, transition matrix, approvals, evidence mapping, provider contract, and repo test plan added |

## CODEX SAYS (External Plan Challenge)

Codex found the first draft still too broad. It argued that Inbox, Requirements, Knowledge, Delivery, Admin, roles, approvals, audit, templates, delivery dashboards, deployment evidence, rollback, and integrations were enough to become a lightweight Jira/Productboard clone.

Integrated fixes:

- V1 is now one thin loop: rough need -> clarification -> scored PRD -> task pack export -> manual evidence -> acceptance.
- Knowledge base, templates, dashboards, admin rubric UI, deep integrations, and rollback automation are deferred.
- Project and project membership tables are explicit.
- State transitions now have actor, guard, and side effect.
- Approval is version-bound and invalidated by newer versions.
- Acceptance criteria are individually testable and linked to evidence.
- Delivery provider contract is defined before any deep Coding Loop adapter.
- Test plan moved into the repo at `docs/requirements-platform-test-plan.md`.

## References Used During Planning

- Productboard's Jira integration positioning says issue trackers manage delivery work while product management helps decide what to build. This supports the platform owning requirement clarity before execution: https://www.productboard.com/integrations/jira
- Productboard Spark can generate product specifications from product context and PRD templates. This means "AI writes PRD" is table stakes: https://www.productboard.com/product/spark/
- Productboard's Jira support docs describe two-way sync, field mapping, and status automation. This supports avoiding a tracker replacement in v1: https://support.productboard.com/hc/en-us/articles/11535151728275-Getting-started-with-Productboard-s-Jira-Integration
- Current AI PM tool comparisons already describe ChatPRD-style PRD generation as a known category. The product needs traceability and delivery evidence to stand out.
- OpenAI's Codex agent loop article frames coding agents as tool-using loops. This supports treating Coding Loop integration as a controlled downstream workflow with observable states: https://openai.com/index/unrolling-the-codex-agent-loop/

## Final Approval Gate

Decision: approved for real product build with two constraints.

Constraint 1: v1 owns requirements truth, PRD readiness, task packaging, and delivery evidence. It does not replace all project management.

Constraint 2: v1 integrates with Coding Loop through controlled task packs and evidence ingestion. It does not execute unrestricted coding/deployment actions itself.

Confirmed implementation answers:

1. Alpha buyer/user is the business/product owner working with AI builders.
2. Next build is a real product site, not a prototype-only extension of the static demo.
3. No internal AI Coding Loop API exists yet. V1 uses export/manual evidence first.

Next artifact: `docs/plans/2026-05-15-requirements-platform-real-product.md`.
