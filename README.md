# DataDig PRD Scorer Demo

Runnable MVP demo for the approved alpha direction:

- PRD quality scoring is the wedge.
- V1 skills are curated, non-executable seed records.
- First-run experience uses progressive flow.
- Rubric and skills are seed-file managed.
- Demo runs locally with no external dependencies.

## Run

```bash
npm test
npm run serve
```

Open the printed localhost URL.

## GPT Mode

The browser never receives the OpenAI API key. `server.mjs` exposes local JSON endpoints and calls the OpenAI Responses API from Node.

```bash
OPENAI_API_KEY=sk-... npm run serve
```

Optional:

```bash
OPENAI_BASE_URL=https://your-proxy.example.com/v1
OPENAI_MODEL=gpt-5.4-mini
```

You can also configure the proxy URL, API key, and GPT-5 series model directly in the page. Page-provided values are used only for the current browser session and are sent to the local Node server per request.

If no API key is configured, the app automatically falls back to the deterministic local PRD generator and scorer. This keeps the demo runnable without network access or paid API usage.

## Demo Flow

1. Fill guided intake or use the sample.
2. Choose a curated skill.
3. Generate a PRD.
4. Score readiness gates.
5. Apply suggestions and rescore.
6. Export Markdown.

## What Is Mocked

Without `OPENAI_API_KEY`, `src/prd-engine.js` simulates generation and scoring with deterministic seed data so the product loop can be tested before backend work begins.

With `OPENAI_API_KEY`, generation and scoring are delegated to GPT through `src/openai-client.js`, while the deterministic scorer still supplies the critical-gap report used by the GPT judge.
