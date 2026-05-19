import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { exportMarkdown, generatePrd, scorePrd, skills } from "../src/prd-engine.js";

test("static app shell renders Chinese UI labels", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(html, /PRD 质量评分工作台/);
  assert.match(html, /引导式录入/);
  assert.match(html, /选择技能/);
  assert.match(html, /生成 PRD/);
  assert.match(html, /质量评分/);
  assert.match(html, /API Key/);
  assert.match(html, /代理地址/);
  assert.match(html, /<select id="api-model"/);
  assert.match(html, /gpt-5\.4-mini/);
  assert.match(html, /仅本次页面会话使用/);
  assert.doesNotMatch(html, />Choose skill</);
  assert.doesNotMatch(html, />Generate PRD</);
});

test("seed skills and generated PRD use Chinese display copy", () => {
  assert.ok(skills.every((skill) => /[\u4e00-\u9fa5]/.test(skill.name)));

  const prd = generatePrd({
    idea: "AI PRD 质量评分器",
    targetUser: "AI builders",
    currentWorkaround: "手写 prompt",
    successMetric: "60% 用户会根据评分修改 PRD",
    constraints: "只支持 curated skills"
  }, "ai-builder");
  const report = scorePrd(prd, "ai-builder");
  const exported = exportMarkdown(prd, report);

  assert.match(prd.markdown, /## 问题陈述/);
  assert.match(prd.markdown, /## 目标用户/);
  assert.match(exported, /## 评分摘要/);
  assert.match(report.band, /未就绪|需要产品修订|可构建|全部就绪/);
});
