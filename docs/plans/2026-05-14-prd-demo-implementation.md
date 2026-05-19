# AI PRD Demo Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a runnable browser demo for the approved MVP loop: guided intake -> curated skill -> generated PRD -> quality score -> apply suggestions.

**Architecture:** Use a static frontend so the demo runs without dependency installation. Keep the PRD generation and scoring logic in pure JavaScript modules so it can be tested with Node's built-in test runner and reused by the UI.

**Tech Stack:** HTML, CSS, vanilla JavaScript ES modules, Node built-in `node:test`, no external dependencies.

---

### Task 1: Core PRD Engine Tests

**Files:**
- Create: `package.json`
- Create: `test/prd-engine.test.mjs`

**Steps:**
1. Write tests for seeded skills, PRD generation, scoring gates, and suggestion application.
2. Run `npm test` and verify it fails because the engine does not exist.
3. Implement `src/seed-data.js` and `src/prd-engine.js`.
4. Run `npm test` and verify it passes.

### Task 2: Static App UI

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `src/app.js`
- Create: `server.mjs`

**Steps:**
1. Build a progressive flow: intake, skill selection, generated PRD, score report.
2. Add controls for applying suggestions and rescoring.
3. Add Markdown export using a browser download.
4. Start local static server and verify the app loads.

### Task 3: Documentation

**Files:**
- Create: `README.md`

**Steps:**
1. Document the demo scope, run commands, and what is intentionally mocked.
2. Verify tests still pass.

