# TODOs

## P1: Validate PRD Scoring Demand With 5 Target Users

What: Interview 5 target users and ask them to bring a real messy product idea or existing PRD.  
Why: The platform depends on users caring about PRD quality scoring, not just document generation.  
Pros: Avoids building another generic PRD generator.  
Cons: Takes founder time before coding.  
Context: Ask users whether they trust a score, what evidence they need, and what makes a PRD "ready for engineering."  
Effort: Human M, CC+gstack S.  
Depends on: None.

## P1: Build Scoring Eval Fixture Set

What: Create 30-50 low, medium, high, and adversarial PRD fixtures for the scoring model.  
Why: The built-in scoring model needs calibration and regression tests before users rely on it.  
Pros: Prevents rubric drift and catches hallucinated scoring.  
Cons: Requires hand-authoring initial fixtures and human benchmark scores.  
Context: Include missing target user, vague metrics, no non-goals, no acceptance criteria, AI feature without eval plan, over-scoped MVP, and technically underspecified PRD examples. Require at least 2 human reviewers and track judge variance across 3 runs.  
Effort: Human M, CC+gstack S.  
Depends on: PRD schema and rubric v1.

## P1: Write LLM Data Handling Policy

What: Define what PRD content is sent to the model, what is stored raw, what is hashed, retention period, provider data controls, and deletion behavior.  
Why: Users may paste confidential roadmap, customer, and strategy data into PRDs.  
Pros: Makes privacy posture concrete before beta.  
Cons: May constrain debugging if raw traces are disabled.  
Context: Default beta retention should be 30 days for raw traces only when users accept the privacy notice. Logs should never include raw PRD content.  
Effort: Human M, CC+gstack S.  
Depends on: LLM provider choice.

## P1: Define Tenant Isolation Test Matrix

What: Add negative authorization tests for every project-scoped resource.  
Why: Cross-tenant leakage is launch-blocking for a PRD tool because PRDs often contain confidential strategy.  
Pros: Forces a single data-access boundary and catches the worst class of SaaS bug.  
Cons: Adds test setup work early.  
Context: Cover projects, intake answers, PRD revisions, score reports, score items, exports, job results, skills, and rubric admin routes.  
Effort: Human M, CC+gstack S.  
Depends on: Auth and schema design.

## P2: Validate Revision Suggestion UX

What: Test whether users apply suggested edits, insert missing sections, dismiss findings, or ask follow-up questions after scoring.  
Why: The revision loop is where the score becomes useful.  
Pros: Separates actionable scoring from passive report generation.  
Cons: Requires instrumentation and UI polish.  
Context: Track accepted suggestions, dismissed findings, rescore-section usage, and score delta after action.  
Effort: Human M, CC+gstack S.  
Depends on: Score report UI.

## P1: Treat Prompt Templates As Code

What: Add signed immutable prompt versions, review approval, prompt-injection fixture tests, rollback, and audit logs for every curated skill prompt.  
Why: Non-executable prompts can still leak data, bias output, or override intended scoring behavior.  
Pros: Makes curated skills safer without building an executable sandbox.  
Cons: Adds release process overhead for prompt edits.  
Context: No runtime production prompt editing in alpha. Seed-file changes should go through tests and review before publish.  
Effort: Human M, CC+gstack S.  
Depends on: Skill schema and prompt storage.

## P1: Define Queue And Cost Controls

What: Pick managed job infrastructure and define timeout, retry, cancellation, superseded-job handling, idempotency, quotas, and token/cost telemetry.  
Why: Generation and scoring are LLM-heavy background jobs. Without controls, users can see stale results or create runaway cost.  
Pros: Makes the app operable from day 1.  
Cons: Requires an infrastructure choice before implementation.  
Context: Prefer Inngest or Trigger.dev for alpha instead of hand-rolling queue semantics.  
Effort: Human M, CC+gstack S.  
Depends on: Deployment target.

## P2: Design Full Skill Trust Model

What: Define trust tiers, permissions, review workflow, and sandbox policy for future custom skills.  
Why: Custom skills are deferred from MVP but likely matter if the product becomes a platform.  
Pros: Gives a path from curated skills to ecosystem.  
Cons: Easy to overbuild before demand.  
Context: Research flags prompt injection, state-changing actions, and supply-chain risk as real issues in skill ecosystems.  
Effort: Human L, CC+gstack M.  
Depends on: MVP traction with curated skills.

## P2: Add Integrations After Export Demand Repeats

What: Add Notion, Linear, Jira, or GitHub export integrations only after repeated manual export usage.  
Why: Integrations are useful but not needed to validate PRD generation and scoring.  
Pros: Improves workflow fit for teams.  
Cons: OAuth, API drift, support burden.  
Context: Start with Markdown and JSON export. Instrument export usage.  
Effort: Human L, CC+gstack M.  
Depends on: Export telemetry and beta feedback.
