<!-- /autoplan restore point: /home/leoal/.gstack/projects/datadig/main-autoplan-restore-20260514-134000.md -->

# AI PRD Platform Autoplan

Generated: 2026-05-14  
Branch: `main`  
Repo state: empty repo, no commits yet  
Status: `APPROVED_FOR_IMPLEMENTATION`

## Source Request

User wants to build a platform where users can use AI plus skills to generate product requirement documents, then the platform can score those requirements through a built-in PRD scoring model.

## Plan Summary

Build a PRD generation and scoring workspace. Users answer a guided intake, select one or more versioned skills, generate a structured PRD, then run a built-in scoring model that returns category scores, evidence, risks, and concrete revision suggestions.

The MVP should not be a general-purpose agent runtime. Skills in v1 are curated, versioned workflow templates with constrained prompts and schema validators. Arbitrary user-uploaded executable skills are explicitly out of scope for v1 because that turns the product into a sandbox, malware, and supply-chain project before the PRD product proves value.

Alpha scope is smaller than the full MVP: project workspace, guided intake, seeded curated skills, PRD generation, PRD scoring, revision suggestions, and Markdown/JSON export. PDF, object storage, full admin UI, full audit explorer, custom organization rubrics, and version-history UI are beta or later unless early users prove they are blocking.

Final scope decision, 2026-05-14: user confirmed the first build should be a runnable MVP. Do not build PDF export, object storage, full admin UI, or custom organization rubrics in alpha.

## Premise Gate

These premises need user confirmation before implementation:

| Premise | Review | Decision |
|---|---|---|
| Users struggle less with PRD formatting than with product thinking, missing edge cases, and engineering handoff clarity. | Strong. This matches current PRD tool positioning and product manager discussions, but should be validated with 5 target users. | Proceed, validate during beta. |
| "Skills" are a better wedge than a generic prompt box. | Strong if skills encode reusable domain workflows, weak if they are just prompt templates with fancy naming. | Proceed with curated skill packs only. |
| The scoring model is the product's trust anchor. | Very strong. Without scoring, this is another PRD generator. | Make scoring explainable, versioned, and auditable from day 1. |
| Users will accept AI scoring if it cites evidence from their PRD. | Reasonable. Opaque scores are easy to dismiss. | Require evidence snippets and rubric-level justifications. |
| v1 can avoid full multi-tenant custom skill execution. | Strong. This is the main scope control. | Do not allow executable third-party skills in MVP. |
| Users will revise after seeing a score. | Unproven and central. If they do not revise, the score is decoration. | Track revision-after-score, accepted suggestions, dismissed findings, and score improvement per session. |

Premise gate update, 2026-05-14: user confirmed the platform wedge is PRD quality scoring, not a skill marketplace.

Skill boundary update, 2026-05-14: user confirmed v1 uses curated non-executable skills only. No user-uploaded executable skills, custom code, tool calls, filesystem/network access, package installs, public marketplace publishing, or unreviewed prompt templates in v1.

## Product Definition

### Target Users

- Primary alpha user: AI builders turning rough ideas into coding-agent-ready specs.
- Secondary later users: solo founders turning rough ideas into buildable specs.
- Later team buyers: product managers and agencies that need a consistent PRD bar across teams.

Target user decision, 2026-05-14: user chose option A, focus alpha on AI builders. The generated PRD is intended to be executed by users, especially AI builders or coding agents.

### Core Job

"Take my messy idea, ask the missing questions, generate a PRD my engineer or AI coding agent can act on, then tell me exactly why it is or is not good enough."

### Beta Success Criteria

The first beta is successful only if these numbers move:

- At least 60% of beta users revise a PRD after seeing a score.
- At least 40% of scoring sessions lead to an accepted suggestion or inserted missing section.
- At least 70% agreement between human reviewers and the scoring verdict band on a 30-50 PRD calibration set.
- At least 50% of users export a PRD after scoring.
- At least 3 of 10 target users say they would pay or ask to use it on another real spec.
- Median generated PRD improves by at least one verdict band after one revision loop.

### MVP User Journey

1. User creates a project.
2. User enters a rough idea, target user, product goal, constraints, and optional source notes.
3. User chooses skill packs, such as SaaS MVP, consumer app, internal tool, AI feature, marketplace, or devtool.
4. The app runs deterministic guided intake with skill-specific question sets and saved answers. No open-ended agent loop in alpha.
5. The platform scores the PRD with a versioned rubric.
6. User sees category scores, missing evidence, critical gaps, suggested edits, and readiness gates.
7. User applies suggested edits, inserts missing sections, dismisses irrelevant findings, or asks follow-up questions.
8. User reruns scoring on the changed revision.
9. User exports Markdown and implementation-ticket JSON.

## 12-Month Dream State

```
CURRENT STATE                 THIS PLAN                         12-MONTH IDEAL
Empty repo             ->     PRD workspace + scoring      ->    Product spec OS
No product artifact           Curated skill workflow             Benchmarked PRDs
No user signal                Explainable score reports          Skill marketplace
No quality bar                Revision loop                      CI-style PRD gates
```

The 12-month version is not just "generate docs." It is a requirements quality platform. PRDs become testable artifacts with versioned rubrics, measurable gaps, and handoff readiness.

## Implementation Alternatives

| Approach | Summary | Effort | Risk | Pros | Cons | Decision |
|---|---|---:|---:|---|---|---|
| A. Prompt-only generator | Single form calls an LLM and returns a PRD. | S | Med | Fastest demo, few moving parts. | Weak differentiation, no trust, no reusable skill system. | Rejected. |
| B. Curated skills + rubric scoring MVP | Versioned skill templates, structured PRD schema, explainable scoring reports. | M | Med | Strong wedge, manageable security, produces compounding data. | Needs careful rubric design and evals. | Accepted. |
| C. Full skill marketplace/runtime | Users upload, compose, and execute arbitrary skills. | XL | High | Big platform vision. | Huge security surface, slow to prove PRD value. | Deferred. |

Recommendation: choose Approach B. It ships the complete useful loop while avoiding the fake-platform trap.

## Accepted MVP Scope

- Account and project workspace.
- Guided idea intake with saved answers.
- Curated skill catalog with fixed metadata, prompt fragments, input schema, output schema, and version number.
- Skill selection for PRD generation.
- Structured PRD schema.
- AI generation pipeline that produces a PRD plus trace metadata.
- Built-in PRD scoring model using deterministic rubric checks plus LLM judge.
- Explainable score report with category scores, evidence, missing sections, critical risks, and suggested revisions.
- Revision loop with score history.
- Export to Markdown and JSON.
- Admin-only rubric and skill version management.
- Signed prompt and skill publishing flow, even if alpha publishing is seed-file based.

## NOT in Scope

| Item | Rationale |
|---|---|
| User-uploaded executable skills | Too much supply-chain and sandbox risk before product value is proven. |
| Public skill marketplace | Requires moderation, trust tiers, reviews, and abuse handling. |
| Collaborative real-time editing | Useful later, not needed to validate generation and scoring. |
| Payment/billing | Defer until beta retention and willingness-to-pay signal exist. |
| Figma/prototype generation | Adjacent, but PRD quality gate should prove itself first. |
| Direct Jira/Linear/Notion sync | Export is enough for v1. Integrations follow repeated demand. |
| Custom organization rubrics | Admin-managed global rubric first. Team rubrics later. |
| PDF export | Markdown and JSON are enough for alpha. PDF follows export usage demand. |
| Full audit-event explorer | Store minimal trace metadata now, build UI only if support/debugging pain appears. |

## What Already Exists

This repository has no product code, documentation, or test framework yet. No existing flows can be reused.

External landscape signals:

- PRD tools already exist, including PRD Forge, IdeaForge, PRD Studio, PRD Builder, IdeaPlan, AI Koder Plan Builder, and Beam's PRD generator.
- Skill platforms and marketplaces already exist, including AXXON, TutuoAI, PolySkill, FerretForge, and Refly.
- Research on agent skills flags reusable procedural skills as useful but also calls out supply-chain, prompt-injection, and state-changing action risks.
- Rubric-based LLM evaluation research points toward explicit criteria, justifications, and actionable revisions as the right shape for scoring.

Implication: differentiation should be the combination of curated skill-driven PRD generation, explainable rubric scoring, and a revision loop. "AI writes PRDs" is not enough.

## Product Requirements

### PRD Schema

Every generated PRD must include:

- Problem statement.
- Target user and underserved pain.
- Current workaround.
- User stories.
- Non-goals.
- Functional requirements.
- Non-functional requirements.
- UX flow and screens.
- Data model.
- API or integration assumptions.
- Edge cases.
- Error states.
- Security and privacy considerations.
- Success metrics.
- Launch plan.
- Test and acceptance criteria.
- Open questions.

### Skill Schema

Each skill must include:

```json
{
  "id": "ai-feature-prd",
  "name": "AI Feature PRD",
  "version": "1.0.0",
  "description": "Guides PRD generation for LLM-backed product features.",
  "inputs": ["idea", "target_user", "constraints", "existing_context"],
  "prompt_template": "curated admin-only template",
  "output_contract": "prd.v1",
  "rubric_modifiers": ["eval_plan_required", "model_failure_modes_required"],
  "trust_tier": "curated"
}
```

Skill and prompt publishing policy:

- Curated prompts are treated as code.
- Published skill and prompt versions are immutable and signed.
- Runtime editing of production prompts is not allowed.
- Every prompt change needs fixture tests, prompt-injection tests, reviewer approval, audit event, and rollback path.
- V1 skills cannot include external URLs, imports, network access, filesystem access, package dependencies, tool calls, or secrets access.

Seed skill requirements:

| Skill | Extra Intake | Required PRD Additions | Domain Risks | Scoring Delta |
|---|---|---|---|---|
| SaaS MVP | buyer, workflow frequency, current workaround | pricing assumption, onboarding, activation metric | fake demand, too-wide ICP | Scope and metric checks weighted higher |
| AI Feature | model role, failure tolerance, eval data | eval plan, failure modes, human fallback | hallucination, privacy, latency | AI risk cap applies |
| Marketplace | supply side, demand side, liquidity wedge | marketplace bootstrapping plan | cold start, trust and safety | Liquidity and trust checks added |
| Internal Tool | operator role, frequency, existing system | permissions, auditability, data import/export | stale data, shadow workflows | Ops readiness weighted higher |
| Devtool | target developer, integration point, install path | API examples, errors, docs, CI fit | setup friction, unclear value | Handoff and examples weighted higher |

### Scoring Model

Use a hybrid scorer:

1. Deterministic completeness checks validate required sections and schema shape.
2. Rule-based validators detect empty claims, missing metrics, missing non-goals, missing edge cases, and missing acceptance criteria.
3. LLM judge scores each rubric category with evidence quotes from the PRD.
4. Score report stores rubric version, model version, prompt version, input hash, output hash, and trace ID.

### Scoring Calibration

The score cannot be trusted until it is calibrated. Before beta:

- Create 30-50 PRD fixtures across low, medium, high, and adversarial quality.
- Have at least 2 human reviewers assign verdict bands and category scores.
- Track inter-rater agreement and resolve rubric ambiguity before model tuning.
- Run each fixture through the LLM judge 3 times to measure variance.
- Define false-positive policy: a PRD marked ready that is not actually buildable is worse than a false negative.
- Require regression checks before any rubric, prompt, or model version change.
- Block beta until scorer agreement against human labels meets the agreed threshold.

Rubric categories:

| Category | Weight | What Good Looks Like |
|---|---:|---|
| Problem clarity | 15 | Specific user, painful current workaround, clear why-now. |
| User specificity | 10 | Named personas or segments with concrete context. |
| Scope discipline | 10 | Explicit goals, non-goals, tradeoffs, and MVP boundary. |
| Functional completeness | 15 | Requirements cover happy path, edge cases, and permissions. |
| UX readiness | 10 | User flow, states, and screen-level behavior are clear. |
| Engineering handoff | 15 | Data model, APIs, acceptance criteria, and test plan are actionable. |
| Risk coverage | 10 | Security, privacy, AI failure modes, launch risks. |
| Metrics and validation | 10 | Success metrics and feedback loop are measurable. |
| Decision quality | 5 | Open questions are called out rather than hidden. |

Verdict bands:

- `90-100`: All readiness gates passed.
- `75-89`: Buildable with minor gaps.
- `60-74`: Needs product revision before implementation.
- `<60`: Not ready. Missing core thinking.

Readiness dimensions are reported separately:

- Product clarity.
- UX readiness.
- Engineering handoff.
- Testability.
- Coding-agent readiness.

"Ready for implementation" is shown only when all required dimensions clear their gate. Otherwise the product shows the exact blocked gate, for example "Product-clear, not coding-agent ready: missing acceptance tests and API assumptions."

Score and gates are separate:

- Numeric score shows quality gradient.
- Gates decide readiness.
- A high score cannot override missing target user, problem statement, non-goals, acceptance criteria, security/privacy, or AI eval plan.

Critical gap override:

- Any missing target user, problem statement, non-goals, or acceptance criteria caps the score at 74.
- Any missing security/privacy section for user-data products hard-fails readiness and caps the score at 59.
- Any AI feature without failure modes and eval plan caps the score at 74.
- Evidence must include PRD section path or span reference plus an evidence-quality label: specific, vague, contradicted, or absent.

Curated rubric profiles in v1:

- SaaS MVP.
- AI feature.
- Marketplace.
- Internal tool.
- Devtool.

Each profile extends the global base rubric with domain-specific required sections, risk checks, and score caps.

### Revision Actions

Every score finding must offer at least one action:

- Apply suggested edit.
- Insert missing section.
- Ask follow-up question.
- Dismiss finding with reason.
- Rescore this section.

Track accepted suggestions, dismissed findings, score delta after action, and time from score to export.

## Architecture Review

### Proposed Stack

- Next.js app with TypeScript.
- Postgres for projects, PRDs, skills, rubrics, scores, revisions, and audit events.
- Prisma or Drizzle for typed database access.
- Inngest or Trigger.dev for long-running generation and scoring jobs in alpha; do not hand-roll queue semantics.
- Object storage deferred until PDF or large snapshot exports become necessary.
- LLM provider abstraction with request/response logging redaction.

Queue requirements:

- Per-job timeout.
- Retry policy with max attempts.
- Cancellation support.
- Superseded job detection.
- Idempotency key on every generation, scoring, and export job.
- Per-user and per-project rate limits.
- Token and cost telemetry on every LLM call.

### System Architecture

```
Browser
  |
  v
Next.js App
  |-- Auth/session boundary
  |-- Project workspace
  |-- PRD editor
  |-- Score report UI
  |
  v
API Layer
  |-- Intake controller
  |-- Generation controller
  |-- Scoring controller
  |-- Export controller
  |
  v
Domain Services
  |-- SkillCatalogService
  |-- PrdGenerationService
  |-- PrdSchemaValidator
  |-- RubricScoringService
  |-- ScoreReportService
  |-- ExportService
  |
  +--> Queue Worker
  |      |-- generate_prd job
  |      |-- score_prd job
  |      |-- export_markdown job
  |
  +--> Postgres
  |
  +--> LLM Provider
```

### Data Flow

```
User idea
  -> Intake answers
  -> Skill selection
  -> Prompt assembly with schema contract
  -> LLM generation
  -> PRD schema validation
  -> Draft PRD persisted
  -> Deterministic checks
  -> LLM rubric judge
  -> Score report persisted
  -> UI shows gaps and revision actions
```

### State Machine

```
DRAFT_INPUT
  -> GENERATING
  -> GENERATED
  -> SCORING
  -> SCORED
  -> REVISING
  -> SCORING
  -> APPROVED_FOR_EXPORT

Failure states:
  GENERATION_FAILED -> retry or edit input
  VALIDATION_FAILED -> repair draft or regenerate
  SCORING_FAILED -> retry scoring
  EXPORT_FAILED -> retry export
  CANCELLED -> no result applied
  SUPERSEDED -> older job result ignored
  STALE_SCORE -> score belongs to older PRD revision
  EXPORT_STALE -> export belongs to older PRD revision
```

## Data Model

Core tables:

- `users`
- `projects`
- `intake_answers`
- `skills`
- `skill_versions`
- `rubrics`
- `rubric_versions`
- `prompt_versions`
- `prds`
- `prd_revisions`
- `job_runs`
- `llm_requests`
- `generation_runs`
- `score_reports`
- `score_items`
- `exports`
- `audit_events`

Key rules:

- Skill versions are immutable after publish.
- Rubric versions are immutable after publish.
- PRD revisions are append-only.
- Score reports point to exact PRD revision, rubric version, prompt version, and model version.
- Generation and scoring runs store redacted trace metadata, not raw secrets.
- Jobs can only write results to the immutable revision ID they started from.
- Newer PRD revisions supersede in-flight scoring and export jobs.
- Every LLM request has an `idempotency_key`, token counts, model name, provider, estimated cost, and retention class.

## Security & Threat Model

| Threat | Control |
|---|---|
| Prompt injection inside user notes | Treat user content as data, isolate it from system/developer instructions, use structured output validation. |
| Malicious skill payload | MVP only allows admin-curated text templates, no executable user skills. |
| Cross-tenant data leakage | Row-level tenant checks, project ownership checks on every query, integration tests for authorization. |
| LLM leaking secrets | Do not send secrets to model, redact logs, avoid storing provider credentials in prompts. |
| Score manipulation | Store score evidence and model/rubric versions, make score report auditable. |
| PII in PRDs | Add privacy warning and optional redaction before LLM calls. |
| Export disclosure | Signed URLs with expiration, authorization checked before export generation and download. |

### Tenant Isolation

- Every project-scoped row carries `tenant_id` and `project_id`.
- All project reads and writes go through one server-side data-access boundary that requires the current user and tenant context.
- Admin-only skill and rubric writes are separated from normal user project routes.
- Negative integration tests must cover project, PRD, revision, score report, score item, export, intake answer, and job result access across tenants.

### LLM Data Policy

- User PRD content may be sent to the configured LLM provider only for generation, repair, and scoring.
- Raw prompts and raw model responses are stored only in run records if the user has accepted the privacy notice; otherwise store hashes, token counts, model metadata, and redacted summaries.
- Application logs never contain raw PRD content, user notes, provider keys, or uploaded source text.
- Prompt storage keeps system templates, rubric versions, and skill versions, not user secrets.
- Default retention for raw generation/scoring traces is 30 days for beta, then delete or anonymize.
- Provider configuration must disable training on customer data where the provider supports that control.
- User-facing privacy notice must state what is sent to the model, what is stored, retention period, and how to delete project data.
- Store access audit events for project open, PRD open, score report open, export creation, and export download.

### Cost Controls

- Max intake size per run.
- Max generated PRD size before validation fails.
- Daily generation and scoring quota per user during beta.
- Provider timeout and fallback model policy.
- Per-run estimated cost shown in admin diagnostics.
- Abuse throttle for repeated failed generations or very large inputs.

## Error & Rescue Registry

| Method / Flow | Trigger | Error Name | Rescued | Action | User Sees |
|---|---|---|---|---|---|
| `PrdGenerationService.generate` | LLM timeout | `GenerationTimeoutError` | Yes | Retry with backoff, preserve intake | "Generation timed out. Retry." |
| `PrdGenerationService.generate` | Invalid model output | `PrdValidationError` | Yes | Attempt repair once, then show validation gaps | "Draft needs repair." |
| `RubricScoringService.score` | LLM judge timeout | `ScoringTimeoutError` | Yes | Retry, keep PRD usable | "Scoring delayed. Retry." |
| `RubricScoringService.score` | Missing required PRD section | `CriticalRubricGapError` | Yes | Cap score and list missing sections | Score report with critical gap. |
| `SkillCatalogService.resolve` | Unknown skill version | `SkillVersionNotFoundError` | Yes | Block run, prompt reselection | "This skill version is unavailable." |
| `ExportService.exportMarkdown` | Missing PRD revision | `RevisionNotFoundError` | Yes | Block export | "Cannot export this revision." |
| `AuthGuard.requireProjectAccess` | User lacks project access | `UnauthorizedProjectAccessError` | Yes | Return 404/403 | "Project not found." |

## Failure Modes Registry

| Codepath | Failure Mode | Rescued | Test | User Sees | Logged | Critical Gap |
|---|---|---|---|---|---|---|
| PRD generation | LLM returns malformed JSON | Yes | Required | Repair attempt or validation error | Yes | No |
| PRD generation | User gives one-line vague idea | Yes | Required | Guided missing-question state | Yes | No |
| Skill selection | Skill incompatible with PRD type | Yes | Required | Compatibility warning | Yes | No |
| Scoring | PRD includes empty sections | Yes | Required | Score capped with evidence | Yes | No |
| Scoring | LLM judge returns inconsistent score | Yes | Required eval | Deterministic validator cross-check | Yes | No |
| Auth | User opens another user's PRD URL | Yes | Required integration | Not found/forbidden | Yes | No |
| Export | Export job fails | Yes | Required | Retry export | Yes | No |
| Revision loop | User overwrites a high-scoring revision | Yes | Required | Revision history preserved | Yes | No |
| Scoring | Score job returns after user edits PRD | Yes | Required | Stale score warning, result attached to old revision | Yes | No |
| Export | User exports low-scoring PRD | Yes | Required | Warning and explicit critical-gap override | Yes | No |

## Test Review

### Test Framework Recommendation

No framework exists yet. For a Next.js TypeScript app:

- Unit: Vitest.
- Integration: Vitest with test database.
- E2E: Playwright.
- LLM evals: JSON fixture-based rubric eval runner.

### Coverage Diagram

```
NEW UX FLOWS
  [+] Create project
      [GAP] happy path, empty name, duplicate name, unauthorized user
  [+] Complete guided intake
      [GAP] minimal idea, rich notes, missing target user, long pasted context
  [+] Select skills
      [GAP] compatible skill, incompatible skill, stale skill version
  [+] Generate PRD
      [GAP] success, timeout, malformed output, validation repair failure
  [+] Score PRD
      [GAP] high score, capped score, critical gap, LLM judge timeout
  [+] Revise PRD and rescore
      [GAP] score history, revision diff, preserving old reports
  [+] Export PRD
      [GAP] markdown export, unauthorized export, failed job retry

NEW DATA FLOWS
  intake_answers -> generation_run -> prd_revision
  prd_revision -> deterministic_checks -> llm_judge -> score_report
  prd_revision -> export_job -> export_file

NEW CODEPATHS
  Skill compatibility check
  Prompt assembly
  Schema validation
  Rubric scoring
  Critical gap score caps
  Score report rendering
  Revision history
  Export

NEW BACKGROUND JOBS
  generate_prd
  score_prd
  export_markdown

NEW EXTERNAL CALLS
  LLM generation
  LLM scoring judge
```

Required test additions:

- Unit tests for rubric scoring caps and weighted score calculation.
- Unit tests for PRD schema validation.
- Unit tests for skill compatibility rules.
- Integration tests for project authorization.
- Integration tests for generation and scoring job state transitions.
- Playwright E2E for create project -> generate PRD -> score -> revise -> export.
- Playwright E2E for score suggestion -> apply edit -> rescore section.
- Integration tests for stale job results, superseded scoring, and stale exports.
- Eval fixtures for low, medium, and high quality PRDs.
- Eval regression cases for hallucinated metrics, missing target user, missing acceptance criteria, and AI feature without eval plan.

## Performance Review

Primary p99 targets:

- Project dashboard: < 500 ms server response for first 50 projects.
- PRD editor load: < 800 ms for PRDs up to 50 KB.
- Score report load: < 800 ms for 100 score items.
- Generation/scoring job start: < 2 s queue latency under normal load.

Risks:

- Score report rendering can become heavy if every rubric item stores long evidence snippets. Limit evidence per item to 3 snippets.
- PRD revision history can grow quickly. Paginate revisions and store diffs later if full snapshots become expensive.
- Queue retries can duplicate LLM calls. Use idempotency keys per run.
- LLM latency dominates. UI must show job progress and allow background completion.

## Observability

Metrics:

- `prd_generation_started`
- `prd_generation_succeeded`
- `prd_generation_failed`
- `prd_validation_failed`
- `prd_scoring_started`
- `prd_scoring_succeeded`
- `prd_scoring_failed`
- `score_report_viewed`
- `revision_created`
- `export_created`

Dashboards:

- Generation success rate and p95 latency.
- Scoring success rate and p95 latency.
- Average PRD score by rubric version.
- Critical gap frequency by category.
- Revision count before export.

Logs:

- Use trace IDs across API, job, LLM call, and score report.
- Log model metadata and token counts.
- Do not log raw PRD content in application logs.

## Deployment & Rollout

MVP rollout:

1. Build local app and test suite.
2. Deploy staging with seeded skills and rubric.
3. Run eval fixtures against scoring model.
4. Invite 5-10 target users.
5. Review first 50 generated PRDs manually.
6. Freeze rubric v1.0.0 before paid beta.

Rollback:

- Feature flag generation and scoring separately.
- Keep old rubric versions active for existing score reports.
- Do not mutate historical score reports when rubrics change.

## Design Review

Design scope: yes, this is a full app UI.

### Information Architecture

```
App Shell
  |
  +-- Projects
  |    +-- Project detail
  |         +-- Intake
  |         +-- PRD editor
  |         +-- Score report
  |         +-- Revision history
  |         +-- Export
  |
  +-- Skills
  |    +-- Skill catalog
  |    +-- Skill detail
  |
  +-- Rubric
       +-- Current rubric
       +-- Version history
```

First screen after login should be the project workspace, not a marketing dashboard. The user wants to generate or improve a PRD, so the main action is "New PRD".

### Interaction States

| Feature | Loading | Empty | Error | Success | Partial |
|---|---|---|---|---|---|
| Projects | Skeleton list | "Create your first PRD" | Retry load | Project list | Some archived hidden |
| Intake | Saving indicator | Guided starter prompts | Save failed with retry | Saved | Missing required answers |
| Generation | Job progress | Not generated yet | Retry generation | PRD draft ready | Validation gaps |
| Scoring | Score in progress | No score yet | Retry scoring | Score report | Some rubric items unavailable |
| Revision | Diff loading | No revisions | Retry | Revision saved | Unsaved changes |
| Export | Exporting | No export yet | Retry | Download ready | Export stale vs latest revision |

### UI Principles

- App UI, not marketing page.
- Dense but calm workspace.
- Left navigation for projects and major tools.
- First-time flow is progressive: guided intake first, generated PRD second, scoring panel third.
- Main editor and score report become side-by-side on desktop only after the first score exists.
- Mobile uses stacked tabs: Intake, PRD, Score, History.
- Score uses clear category bars, evidence snippets, and next actions.
- Avoid generic SaaS card grids as the primary workspace.
- Mobile alpha is review and light-edit only, not full long-form PRD authoring.

### Accessibility

- Keyboard navigable editor, skill selector, score report tabs, and export actions.
- 44 px minimum touch target.
- WCAG AA contrast.
- ARIA landmarks for navigation, main content, and status regions.
- Job progress announced through polite live regions.

## Eng Review

### Scope Challenge

The complete MVP touches more than 8 files and introduces more than 2 services. That is expected for a greenfield app, but the risk is trying to ship every admin/versioning/export feature in the first coding pass.

Alpha cut:

- Keep: project, intake, seeded skills, generation, scoring, revision suggestions, Markdown/JSON export.
- Defer: PDF, object storage, full admin UI, full audit explorer, public skills, custom organization rubrics, full version-history UI.

Implementation should be split:

1. Foundation: app shell, auth, database, project model.
2. PRD generation: intake, curated skills, generation job, PRD schema.
3. Scoring: rubric model, deterministic checks, LLM judge, score report.
4. Revision/export: history and Markdown export.
5. Admin: skill/rubric management, can be seed-file driven for alpha.

### Architecture Issues Found

| Severity | Issue | Decision |
|---|---|---|
| P1 | Executable custom skills would create unsafe scope. | Keep v1 skills curated and non-executable. |
| P1 | Opaque PRD score will not be trusted. | Store evidence and rubric item rationale. |
| P1 | Rubric changes can invalidate historical scores. | Version rubrics immutably. |
| P1 | Score bands are meaningless without calibration. | Add 30-50 fixture PRDs, human benchmark, variance checks, and regression gates. |
| P1 | Tenant isolation is underspecified. | Enforce a single data-access boundary and negative route tests for every project-scoped object. |
| P1 | LLM data handling is too vague. | Add explicit provider, storage, redaction, retention, and privacy notice rules. |
| P1 | Curated prompt templates still create trust risk. | Treat prompts as code with signed versions, review, fixture tests, injection tests, and rollback. |
| P1 | Target user is too broad for alpha. | Focus alpha on AI builders making coding-agent-ready specs. |
| P1 | Weighted scores can hide missing must-have sections. | Separate numeric score from readiness gates. |
| P1 | Queue and cost semantics are unspecified. | Pick managed job infrastructure and define timeout, cancellation, retry, idempotency, quota, and token telemetry. |
| P2 | LLM provider lock-in can create migration pain. | Add thin provider interface, but avoid over-abstracting. |
| P2 | Export before revision history can lose decision context. | Store revision snapshots before export. |

### Code Quality Decisions

- Prefer plain domain services over a generic workflow engine in v1.
- Use explicit service names, not "AgentService" or "AIManager".
- Store prompts and rubrics as versioned data, not scattered constants.
- Keep skill templates admin-owned in seed files or database rows.
- Add schemas at every LLM boundary.

### Performance Decisions

- All LLM calls run in background jobs.
- Use idempotency keys for job retries.
- Paginate projects, revisions, and score history.
- Limit score evidence snippets per rubric item.

## Worktree Parallelization Strategy

| Step | Modules touched | Depends on |
|---|---|---|
| Foundation | app shell, auth, db | None |
| PRD generation | projects, intake, skills, jobs | Foundation |
| Scoring | rubrics, scoring, jobs | Foundation |
| UI workspace | app shell, editor, score report | Foundation, generation/scoring contracts |
| Export/history | revisions, exports | Generation |
| Evals/tests | tests, eval fixtures | Generation and scoring contracts |

Parallel lanes:

- Lane A: Foundation -> shared contracts.
- Lane B: PRD generation, after Foundation.
- Lane C: Scoring, after Foundation.
- Lane D: UI workspace, after contracts stabilize.
- Lane E: Evals/tests, parallel with B and C after schemas exist.

Execution order: build Foundation first, then B + C + E in parallel, then UI workspace and export/history.

## Cross-Phase Themes

1. Trust is the product. The score must explain itself.
2. Skills are a means, not the product. Curated skill packs should improve PRD quality, not advertise agent cleverness.
3. Version everything that affects output. Skills, rubrics, prompts, models, and PRD revisions need immutable references.
4. Do not execute arbitrary skills in v1. The blast radius is not worth it.
5. Evals are not optional. The scoring model needs regression fixtures before users rely on it.
6. The revision loop is where value is proven. A score that does not change user behavior is just decoration.

## Decision Audit Trail

| # | Phase | Decision | Classification | Principle | Rationale | Rejected |
|---|---|---|---|---|---|---|
| 1 | CEO | Use curated skills + rubric scoring MVP | Auto | Completeness | Complete enough to prove differentiated value without marketplace risk. | Prompt-only generator |
| 2 | CEO | Defer executable skill marketplace | Auto | Boil lakes | Security blast radius is outside MVP and not required to validate PRD quality. | Full marketplace in v1 |
| 3 | CEO | Make scoring the trust anchor | Auto | Pragmatic | Scoring differentiates the product from generic PRD generators. | Generation-only positioning |
| 4 | Design | Build app workspace first, not marketing homepage | Auto | Explicit over clever | User's first job is creating and improving PRDs. | Hero/landing-first first screen |
| 5 | Design | Progressive first-run flow, then side-by-side revision mode | Taste | Completeness | Best balance between first-use clarity and power-user revision speed. | Side-by-side from first screen |
| 6 | Eng | Version skills, rubrics, prompts, PRD revisions, and score reports | Auto | Completeness | Without versioning, scores become unauditable. | Mutable rubric rows |
| 7 | Eng | Use background jobs for LLM calls | Auto | Pragmatic | Keeps UI responsive and supports retries. | Blocking request/response calls |
| 8 | Eng | Add eval fixtures for scoring before beta | Auto | Completeness | A scoring model without regression tests will drift silently. | Manual-only QA |
| 9 | CEO | Add beta success criteria for scoring trust | Auto | Completeness | The product wedge must be measured by revision behavior and human agreement, not vibes. | Ship without validation metrics |
| 10 | Eng | Add scoring calibration set before beta | Auto | Completeness | Verdict bands need human benchmarks and variance checks. | Raw weighted rubric only |
| 11 | Design | Use progressive first-run layout before side-by-side editing | Auto | Pragmatic | New users need one clear path before power-user revision mode. | Side-by-side from first screen |
| 12 | Eng | Add stale job and stale export states | Auto | Completeness | Users will edit while jobs run, and old results must not appear current. | Only success/failure states |
| 13 | Eng | Treat prompt templates as code | Auto | Completeness | Non-executable prompts can still leak, bias, or override behavior if changed casually. | Runtime prompt editing |
| 14 | CEO | Narrow alpha target user to AI builders | Taste | Pragmatic | Coding-agent-ready specs make the scoring value easiest to validate. | All target segments in alpha |
| 15 | Eng | Separate score from readiness gates | Auto | Explicit over clever | Averages must not mask missing must-have PRD sections. | Weighted score only |

## User Challenges

### Challenge 1: Do not make v1 a general skill execution platform

You said: users can use AI plus skills to generate PRDs.  
Recommendation: interpret "skills" as curated, versioned workflow templates for v1, not arbitrary executable user skills.  
Why: executable skills introduce sandboxing, permission, moderation, malware, prompt injection, and supply-chain concerns before the PRD product proves demand.  
What context may be missing: if your actual wedge is a skill marketplace, not PRD quality, this recommendation may be too narrow.  
If this recommendation is wrong: the product may feel less platform-like at launch, and early skill creators cannot upload custom skills.

Decision: accepted by user on 2026-05-14. V1 skills are curated, non-executable workflow templates.

## Taste Decisions

### Choice 1: Editor and score report layout

Recommendation: progressive first-run flow, then desktop side-by-side PRD editor and score report after the first score exists.  
Alternative: side-by-side from the first screen, or wizard-only.  
Impact: progressive flow reduces first-use overload; side-by-side still supports fast revision once the score exists.

Decision: accepted by user on 2026-05-14. First-time experience uses progressive flow; side-by-side revision mode appears after first score.

### Choice 2: Admin rubric management timing

Recommendation: seed-file rubric management for alpha, admin UI before beta.  
Alternative: build full admin UI in the first pass.  
Impact: seed-file alpha ships faster, full admin UI reduces engineering friction once rubrics change often.

Decision: accepted by user on 2026-05-14. Alpha uses seed-file rubric and skill management. Full admin UI is deferred until rubric/skill edits become frequent enough to justify it.

### Choice 3: Alpha target user

Recommendation: AI builders turning ideas into coding-agent-ready specs.  
Alternative: broad audience across founders, PMs, agencies, and AI builders.  
Impact: narrow alpha makes scoring easier to validate; broad alpha may expose more use cases but muddies the quality bar.

Decision: accepted by user on 2026-05-14. Alpha focuses on AI builders because generated PRDs are meant to be executed by users and coding agents.

## Review Scores

| Review | Score | Summary |
|---|---:|---|
| CEO | 8/10 | Strong wedge if scoring is explainable. Main risks are overbuilding skills and choosing too many target users. |
| Design | 7/10 -> 9/10 | Initial UI was underspecified. Added IA, states, accessibility, and workspace rules. |
| Eng | 8/10 -> 9/10 | Architecture is sound if arbitrary skill execution stays out of v1. Added calibration, tenant isolation, LLM data policy, prompt publishing controls, stale job states, cost controls, and eval requirements. |

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|---|---|---|---:|---|---|
| CEO Review | `/plan-ceo-review` | Scope & strategy | 1 | issues_open | 1 user challenge, beta validation metrics added |
| Design Review | `/plan-design-review` | UI/UX gaps | 1 | clean | UI scope clarified, no critical unresolved design gap |
| Eng Review | `/plan-eng-review` | Architecture & tests | 1 | issues_open | evals/versioning/security boundaries required |
| Codex Review | `codex exec` | Independent outside voice | 1 | issues_open | Run was partially contaminated by local skill files, but plan-specific findings were integrated where they matched independent review |

## References Used During Planning

- PRD-Studio, https://www.prd-studio.com/: AI-generated PRDs in minutes are already table stakes. This plan must differentiate through scoring trust and revision behavior.
- PRD Forge, https://prdforge.app/: structured AI-product PRD workflow and AI feedback already exist. This plan needs stronger calibrated scoring, not just feedback.
- PRD Stacks, https://www.prdstacks.com/: multi-agent developer-ready PRD generation exists. This plan should focus on measurable readiness gates and coding-agent readiness.
- MakePRD, https://www.makeprd.ai/: PRD plus build-prompt export exists. This plan should not rely on export as differentiation.
- Microsoft Agent Framework safety docs, https://learn.microsoft.com/en-us/agent-framework/agents/safety: high-risk tool actions need approval and indirect prompt injection threat modeling. This supports non-executable v1 skills.
- Microsoft indirect prompt injection guidance, https://learn.microsoft.com/en-us/security/zero-trust/sfi/defend-indirect-prompt-injection: defenses should be designed into UX, prompt engineering, and architecture early. This supports prompt templates as reviewed code.
- ClawGuard paper, https://arxiv.org/abs/2604.11790: recent agent-security work explicitly includes skill-file injection as an attack channel. This supports deferring executable/custom skills.

## Final Approval Gate

Recommended approval: approved for runnable MVP implementation with the curated-skill boundary.

Before implementation, user must answer:

1. Confirm the premise gate: is the platform's wedge PRD quality scoring, or is the wedge a skill marketplace? Answered: PRD quality scoring.
2. Resolve Challenge 1: curated skills only in v1, or custom skill execution in v1? Answered: curated non-executable skills only.
3. Resolve Taste Decision 1: side-by-side editor/report, or wizard flow? Answered: progressive first-run flow, then side-by-side revision after first score.
4. Resolve Taste Decision 2: seed-file rubric alpha, or admin UI immediately? Answered: seed-file rubric and skill management for alpha.
5. Confirm alpha cut: no PDF, no object storage, no full admin UI, no custom org rubrics until scoring trust is validated. Answered: confirmed, first build should be runnable MVP only.
6. Confirm alpha target user: AI builders first, or broad multi-segment alpha? Answered: AI builders first.
