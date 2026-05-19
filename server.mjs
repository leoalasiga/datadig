import { createReadStream, existsSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";

import { generatePrd, getSkillById, scorePrd } from "./src/prd-engine.js";
import { OpenAiConfigurationError, createOpenAiClient } from "./src/openai-client.js";

const root = resolve(".");
const preferredPort = Number(process.env.PORT || 4173);

const mimeTypes = {
  ".html": "text/html;charset=utf-8",
  ".css": "text/css;charset=utf-8",
  ".js": "text/javascript;charset=utf-8",
  ".json": "application/json;charset=utf-8",
  ".md": "text/markdown;charset=utf-8"
};

export function createRequestHandler(options = {}) {
  const rootDir = options.rootDir || root;
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  return async function requestHandler(req, res) {
    try {
      if (req.method === "POST" && req.url.startsWith("/api/generate-prd")) {
        await handleGeneratePrd(req, res, createClientForRequest(req, env, fetchImpl));
        return;
      }

      if (req.method === "POST" && req.url.startsWith("/api/score-prd")) {
        await handleScorePrd(req, res, createClientForRequest(req, env, fetchImpl));
        return;
      }

      serveStatic(req, res, rootDir);
    } catch (error) {
      const status = error instanceof OpenAiConfigurationError ? 400 : 500;
      sendJson(res, status, {
        error: error.name || "ServerError",
        message: error.message || "Unexpected server error"
      });
    }
  };
}

function createClientForRequest(req, env, fetchImpl) {
  const apiKey = cleanHeader(req.headers["x-openai-api-key"]) || env.OPENAI_API_KEY;
  const model = cleanHeader(req.headers["x-openai-model"]) || env.OPENAI_MODEL;
  const baseUrl = cleanHeader(req.headers["x-openai-base-url"]) || env.OPENAI_BASE_URL;

  return {
    hasOpenAiKey: Boolean(apiKey),
    client: createOpenAiClient({
      apiKey,
      model,
      baseUrl,
      fetchImpl
    })
  };
}

async function handleGeneratePrd(req, res, openAi) {
  const body = await readJson(req);
  const skillId = body.skillId || "ai-builder";
  const skill = getSkillById(skillId);

  if (!openAi.hasOpenAiKey) {
    sendJson(res, 200, {
      mode: "local",
      prd: generatePrd(body.intake || {}, skillId),
      warning: "OPENAI_API_KEY is not configured; used local deterministic generator."
    });
    return;
  }

  const generated = await openAi.client.generatePrd({
    intake: body.intake || {},
    skill
  });
  sendJson(res, 200, {
    mode: "gpt",
    prd: {
      id: `prd-${Date.now()}`,
      skillId: skill.id,
      skillName: skill.name,
      data: generated.data,
      markdown: generated.markdown,
      revision: 1,
      generatedAt: new Date().toISOString(),
      model: generated.model,
      provider: generated.provider,
      providerResponseId: generated.providerResponseId,
      usage: generated.usage
    }
  });
}

async function handleScorePrd(req, res, openAi) {
  const body = await readJson(req);
  const prd = body.prd;
  if (!prd) {
    sendJson(res, 400, { error: "BadRequest", message: "Missing PRD payload." });
    return;
  }

  const skillId = prd.skillId || "ai-builder";
  const skill = getSkillById(skillId);
  const deterministicReport = scorePrd(prd, skillId);

  if (!openAi.hasOpenAiKey) {
    sendJson(res, 200, {
      mode: "local",
      report: deterministicReport,
      warning: "OPENAI_API_KEY is not configured; used local deterministic scorer."
    });
    return;
  }

  const report = await openAi.client.scorePrd({
    prd,
    skill,
    deterministicReport
  });
  sendJson(res, 200, { mode: "gpt", report });
}

function serveStatic(req, res, rootDir) {
  const requestedPath = new URL(req.url, `http://${req.headers.host}`).pathname;
  const safePath = requestedPath === "/" ? "/index.html" : requestedPath;
  const filePath = resolve(join(rootDir, safePath));

  if (!filePath.startsWith(rootDir) || !existsSync(filePath)) {
    res.writeHead(404, { "content-type": "text/plain;charset=utf-8" });
    res.end("Not found");
    return;
  }

  res.writeHead(200, {
    "content-type": mimeTypes[extname(filePath)] || "application/octet-stream"
  });
  createReadStream(filePath).pipe(res);
}

function readJson(req) {
  return new Promise((resolvePromise, reject) => {
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("Request body is too large."));
      }
    });
    req.on("end", () => {
      if (!raw) {
        resolvePromise({});
        return;
      }
      try {
        resolvePromise(JSON.parse(raw));
      } catch {
        reject(new Error("Request body must be valid JSON."));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json;charset=utf-8" });
  res.end(JSON.stringify(body));
}

function cleanHeader(value) {
  if (Array.isArray(value)) return String(value[0] || "").trim();
  return String(value || "").trim();
}

function listen(port) {
  const server = createServer(createRequestHandler());

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && port < preferredPort + 20) {
      listen(port + 1);
      return;
    }
    throw error;
  });

  server.listen(port, "0.0.0.0", () => {
    console.log(`DataDig demo running at http://127.0.0.1:${port}`);
    console.log(`If the in-app browser cannot reach 127.0.0.1, try http://localhost:${port}`);
    for (const address of localAddresses()) {
      console.log(`Network URL: http://${address}:${port}`);
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  listen(preferredPort);
}

function localAddresses() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((entry) => entry && entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address);
}
