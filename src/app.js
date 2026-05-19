import {
  applySuggestion,
  exportMarkdown,
  generatePrd,
  scorePrd,
  skills
} from "./prd-engine.js";

const state = {
  selectedSkillId: "ai-builder",
  prd: null,
  report: null
};

const panels = {
  intake: document.querySelector("#panel-intake"),
  skill: document.querySelector("#panel-skill"),
  prd: document.querySelector("#panel-prd"),
  score: document.querySelector("#panel-score")
};

const statusPill = document.querySelector("#status-pill");
const form = document.querySelector("#intake-form");
const skillGrid = document.querySelector("#skill-grid");
const prdOutput = document.querySelector("#prd-output");
const scoreButton = document.querySelector("#score-prd");
const exportButton = document.querySelector("#export-md");
const apiBaseUrlInput = document.querySelector("#api-base-url");
const apiKeyInput = document.querySelector("#api-key");
const apiModelInput = document.querySelector("#api-model");
const scoreNumber = document.querySelector("#score-number");
const scoreBand = document.querySelector("#score-band");
const scoreCopy = document.querySelector("#score-copy");
const gateList = document.querySelector("#gate-list");
const suggestionList = document.querySelector("#suggestion-list");

renderSkills();
bindEvents();

function bindEvents() {
  document.querySelectorAll("[data-step-target]").forEach((button) => {
    button.addEventListener("click", () => showStep(button.dataset.stepTarget));
  });

  document.querySelector("#fill-sample").addEventListener("click", fillSample);
  document.querySelector("#go-skill").addEventListener("click", () => showStep("skill"));
  document.querySelector("#generate-prd").addEventListener("click", handleGenerate);
  document.querySelector("#score-prd").addEventListener("click", handleScore);
  document.querySelector("#rescore-prd").addEventListener("click", handleScore);
  exportButton.addEventListener("click", handleExport);
}

function renderSkills() {
  skillGrid.innerHTML = skills.map((skill) => `
    <button class="skill-option ${skill.id === state.selectedSkillId ? "is-selected" : ""}" data-skill-id="${skill.id}" type="button">
      <strong>${skill.name}</strong>
      <p>${skill.summary}</p>
      <ul>
        ${skill.questions.map((question) => `<li>${question}</li>`).join("")}
      </ul>
    </button>
  `).join("");

  skillGrid.querySelectorAll(".skill-option").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSkillId = button.dataset.skillId;
      renderSkills();
    });
  });
}

function showStep(step) {
  for (const [name, panel] of Object.entries(panels)) {
    panel.classList.toggle("is-active", name === step);
  }

  document.querySelectorAll(".step").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.stepTarget === step);
  });
}

function fillSample() {
  form.elements.idea.value = "让用户通过 AI 和 curated skills 生成可执行 PRD，并用内置模型评分 PRD 质量";
  form.elements.targetUser.value = "AI builders who need coding-agent-ready PRDs";
  form.elements.currentWorkaround.value = "现在用户靠手写 prompt 和多轮追问生成需求，缺少统一质量门槛，交给 coding agent 后容易漏边界和测试。";
  form.elements.successMetric.value = "60% 用户会根据评分修改 PRD，70% 评分结论和人工 reviewer 一致。";
  form.elements.constraints.value = "Alpha 只做可运行 MVP：curated non-executable skills、seed-file rubric、Markdown/JSON export。不做 PDF、object storage、完整 admin UI。";
}

function getIntake() {
  return {
    idea: form.elements.idea.value,
    targetUser: form.elements.targetUser.value,
    currentWorkaround: form.elements.currentWorkaround.value,
    successMetric: form.elements.successMetric.value,
    constraints: form.elements.constraints.value
  };
}

async function handleGenerate() {
  setBusy(true, "正在生成 PRD...");
  const intake = getIntake();

  try {
    const result = await postJson("/api/generate-prd", {
      intake,
      skillId: state.selectedSkillId
    });
    state.prd = result.prd;
      statusPill.textContent = result.mode === "gpt" ? `GPT 已生成 (${state.prd.model})` : "本地已生成 PRD";
  } catch {
    state.prd = generatePrd(intake, state.selectedSkillId);
    statusPill.textContent = "本地已生成 PRD";
  }

  state.report = null;
  prdOutput.textContent = state.prd.markdown;
  scoreButton.disabled = false;
  exportButton.disabled = true;
  renderScore();
  showStep("prd");
  setBusy(false);
}

async function handleScore() {
  if (!state.prd) return;
  setBusy(true, "正在评分 PRD...");

  try {
    const result = await postJson("/api/score-prd", {
      prd: state.prd
    });
    state.report = result.report;
    statusPill.textContent = result.mode === "gpt"
      ? `GPT 已评分 (${state.report.model})`
      : "本地评分";
  } catch {
    state.report = scorePrd(state.prd, state.prd.skillId);
    statusPill.textContent = "本地评分";
  }

  exportButton.disabled = false;
  if (state.report.ready) {
    statusPill.textContent = "Ready";
  } else if (!statusPill.textContent.includes("评分")) {
    statusPill.textContent = `${state.report.suggestions.length} 个阻塞项`;
  }
  renderScore();
  showStep("score");
  setBusy(false);
}

function renderScore() {
  if (!state.report) {
    scoreNumber.textContent = "--";
    scoreBand.textContent = "还没有评分";
    scoreCopy.textContent = "生成并评分 PRD 后会显示就绪门槛。";
    gateList.innerHTML = "";
    suggestionList.innerHTML = `<div class="empty-note">暂无建议。</div>`;
    return;
  }

  scoreNumber.textContent = state.report.score;
  scoreBand.textContent = state.report.band;
  scoreCopy.textContent = state.report.ready
    ? "所有门槛已通过。这个 PRD 可以进入执行。"
    : "先修复下面的阻塞项，再重新评分。";

  gateList.innerHTML = state.report.gates.map((gate) => `
    <article class="gate">
      <div class="gate-header">
        <strong>${gate.label}</strong>
        <span class="badge ${gate.passed ? "pass" : "fail"}">${gate.passed ? "通过" : "缺口"}</span>
      </div>
      <p>${gate.message}</p>
    </article>
  `).join("");

  if (state.report.suggestions.length === 0) {
    suggestionList.innerHTML = `<div class="empty-note">没有阻塞项。可以导出 PRD 或继续编辑。</div>`;
    return;
  }

  suggestionList.innerHTML = state.report.suggestions.map((suggestion) => `
    <article class="suggestion">
      <strong>${suggestion.title}</strong>
      <p>${suggestion.action}</p>
      <button class="primary" data-suggestion-id="${suggestion.id}" type="button">应用建议</button>
    </article>
  `).join("");

  suggestionList.querySelectorAll("[data-suggestion-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.prd = applySuggestion(state.prd, button.dataset.suggestionId);
      state.report = scorePrd(state.prd, state.prd.skillId);
      prdOutput.textContent = state.prd.markdown;
      statusPill.textContent = state.report.ready ? "Ready" : `${state.report.suggestions.length} blockers`;
      renderScore();
    });
  });
}

function handleExport() {
  if (!state.prd || !state.report) return;
  const content = exportMarkdown(state.prd, state.report);
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "datadig-prd-demo.md";
  link.click();
  URL.revokeObjectURL(url);
}

async function postJson(url, body) {
  const headers = {
    "content-type": "application/json"
  };
  const apiBaseUrl = apiBaseUrlInput.value.trim();
  const apiKey = apiKeyInput.value.trim();
  const apiModel = apiModelInput.value.trim();
  if (apiBaseUrl) {
    headers["x-openai-base-url"] = apiBaseUrl;
  }
  if (apiKey) {
    headers["x-openai-api-key"] = apiKey;
  }
  if (apiModel) {
    headers["x-openai-model"] = apiModel;
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }
  return payload;
}

function setBusy(isBusy, message = "") {
  document.querySelector("#generate-prd").disabled = isBusy;
  document.querySelector("#rescore-prd").disabled = isBusy || !state.prd;
  scoreButton.disabled = isBusy || !state.prd;
  if (isBusy) {
    statusPill.textContent = message;
  }
}
