"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

export default function DeliveryClient({ id }: { id: string }) {
  const [requirement, setRequirement] = useState<any | null | undefined>(undefined);
  const [taskPack, setTaskPack] = useState<any | null>(null);
  const [evidence, setEvidence] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [taskPackError, setTaskPackError] = useState("");
  const [evidenceError, setEvidenceError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [isGeneratingTaskPack, setIsGeneratingTaskPack] = useState(false);
  const [isSubmittingEvidence, setIsSubmittingEvidence] = useState(false);
  const [reviewingEvidenceId, setReviewingEvidenceId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadRequirement() {
      try {
        const response = await fetch(`/api/requirements/${id}`, { cache: "no-store" });
        const payload = await response.json();

        if (response.status === 404) {
          if (!cancelled) setRequirement(null);
          return;
        }
        if (!response.ok) {
          throw new Error(payload.message || "Failed to load requirement.");
        }

        if (!cancelled) setRequirement(payload.requirement);

        const [taskPackResponse, evidenceResponse] = await Promise.all([
          fetch(`/api/requirements/${id}/task-pack`, { cache: "no-store" }),
          fetch(`/api/requirements/${id}/delivery-evidence`, { cache: "no-store" })
        ]);

        if (taskPackResponse.status !== 404) {
          const taskPackPayload = await taskPackResponse.json();
          if (!taskPackResponse.ok) {
            throw new Error(taskPackPayload.message || "Failed to load Task Pack.");
          }

          if (!cancelled) setTaskPack(taskPackPayload.taskPack);
        }

        const evidencePayload = await evidenceResponse.json();
        if (!evidenceResponse.ok) {
          throw new Error(evidencePayload.message || "Failed to load delivery evidence.");
        }

        if (!cancelled) setEvidence(evidencePayload.evidence || []);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Failed to load requirement.");
        }
      }
    }

    loadRequirement();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleGenerateTaskPack() {
    setTaskPackError("");
    setIsGeneratingTaskPack(true);

    try {
      const response = await fetch(`/api/requirements/${id}/task-pack`, {
        method: "POST"
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "生成 Task Pack 失败。");
      }

      setTaskPack(payload.taskPack);
      if (payload.requirement) setRequirement(payload.requirement);
    } catch (generateError) {
      setTaskPackError(generateError instanceof Error ? generateError.message : "生成 Task Pack 失败。");
    } finally {
      setIsGeneratingTaskPack(false);
    }
  }

  async function handleSubmitEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEvidenceError("");
    setIsSubmittingEvidence(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch(`/api/requirements/${id}/delivery-evidence`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          prLink: formData.get("prLink"),
          testReport: formData.get("testReport"),
          deployLink: formData.get("deployLink"),
          notes: formData.get("notes")
        })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "提交交付证据失败。");
      }

      setEvidence((current) => [payload.evidence, ...current]);
      if (payload.requirement) setRequirement(payload.requirement);
      form.reset();
    } catch (submitError) {
      setEvidenceError(submitError instanceof Error ? submitError.message : "提交交付证据失败。");
    } finally {
      setIsSubmittingEvidence(false);
    }
  }

  async function handleReviewEvidence(evidenceId: string, decision: "ACCEPTED" | "CHANGES_REQUESTED") {
    setReviewError("");
    setReviewingEvidenceId(evidenceId);

    try {
      const response = await fetch(`/api/requirements/${id}/delivery-evidence/${evidenceId}/review`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          decision,
          reviewer: "reviewer",
          notes: decision === "ACCEPTED" ? "验收通过" : "需要补充交付证据"
        })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "验收交付证据失败。");
      }

      setEvidence((current) => current.map((item) => item.id === evidenceId ? payload.evidence : item));
      setRequirement(payload.requirement);
    } catch (reviewFailure) {
      setReviewError(reviewFailure instanceof Error ? reviewFailure.message : "验收交付证据失败。");
    } finally {
      setReviewingEvidenceId("");
    }
  }

  if (error) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Load Failed</p>
        <h1>无法读取交付状态</h1>
        <p>{error}</p>
        <Link className="primary-action" href="/workspaces">
          返回 Workspaces
        </Link>
      </section>
    );
  }

  if (requirement === undefined) {
    return <section className="work-panel">正在读取交付状态...</section>;
  }

  if (requirement === null) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Not Found</p>
        <h1>没有找到这条需求</h1>
        <Link className="primary-action" href="/workspaces">
          返回 Workspaces
        </Link>
      </section>
    );
  }

  const data = requirement.versions.at(-1).data;

  return (
    <>
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Delivery Evidence</p>
          <h1>{data.title || "未命名需求"}</h1>
        </div>
        <div className="actions-row">
          <Link className="secondary-action" href={`/requirements/${id}`}>
            返回需求
          </Link>
          <span className="state-pill">{requirement.state}</span>
        </div>
      </header>

      <section className="detail-layout">
        <article className="work-panel">
          <p className="eyebrow">Task Pack</p>
          <h2>{taskPack ? taskPack.summary : "还未生成 Task Pack"}</h2>
          <p>Task Pack 会把通过评分的 PRD 拆成 coding-agent 可以执行的任务卡和验证命令。</p>
          {taskPackError ? <div className="form-error" role="alert">{taskPackError}</div> : null}
          <button className="primary-action button-reset" type="button" onClick={handleGenerateTaskPack} disabled={isGeneratingTaskPack}>
            {isGeneratingTaskPack ? "生成中..." : taskPack ? "重新生成 Task Pack" : "生成 Task Pack"}
          </button>
          {taskPack ? (
            <div className="task-pack-list">
              {taskPack.tasks.map((task: any) => (
                <article className="task-card" key={task.id}>
                  <strong>{task.title}</strong>
                  <span>{task.owner} · {task.status}</span>
                  <ul>
                    {task.acceptance.map((item: string) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          ) : null}
        </article>
        <aside className="work-panel">
          <p className="eyebrow">Acceptance</p>
          <h2>{taskPack ? "验证命令" : "等待交付证据"}</h2>
          {taskPack ? (
            <>
              <div className="command-list">
                {taskPack.verification.commands.map((command: string) => (
                  <code key={command}>{command}</code>
                ))}
              </div>
              <p>交付证据需要包含：{taskPack.verification.evidenceRequired.join("、")}。</p>
            </>
          ) : (
            <p>没有内部 Coding Loop API 前，这里会先支持手动粘贴 PR、测试报告和部署链接。</p>
          )}
        </aside>
      </section>

      <section className="detail-layout prd-workbench">
        <article className="work-panel">
          <p className="eyebrow">Submit Evidence</p>
          <h2>提交交付证据</h2>
          <form className="evidence-form" onSubmit={handleSubmitEvidence}>
            {evidenceError ? <div className="form-error" role="alert">{evidenceError}</div> : null}
            <label>
              PR 链接
              <input name="prLink" placeholder="https://github.com/org/repo/pull/1" />
            </label>
            <label>
              部署或预览链接
              <input name="deployLink" placeholder="https://preview.example.com" />
            </label>
            <label>
              测试报告
              <textarea name="testReport" rows={4} placeholder="例：npm test / npm run build 均通过" />
            </label>
            <label>
              备注
              <textarea name="notes" rows={3} placeholder="补充验收说明、截图路径或风险说明" />
            </label>
            <div className="actions-row">
              <button className="primary-action button-reset" type="submit" disabled={isSubmittingEvidence}>
                {isSubmittingEvidence ? "提交中..." : "提交证据"}
              </button>
            </div>
          </form>
        </article>

        <aside className="work-panel">
          <p className="eyebrow">Evidence History</p>
          <h2>{evidence.length} 条证据</h2>
          {reviewError ? <div className="form-error" role="alert">{reviewError}</div> : null}
          <div className="evidence-list">
            {evidence.length === 0 ? (
              <p>还没有提交交付证据。</p>
            ) : evidence.map((item) => (
              <article className="evidence-card" key={item.id}>
                <strong>{item.status}</strong>
                <span>{new Date(item.createdAt).toLocaleString()}</span>
                {item.prLink ? <a href={item.prLink}>PR 链接</a> : null}
                {item.deployLink ? <a href={item.deployLink}>部署链接</a> : null}
                {item.testReport ? <p>{item.testReport}</p> : null}
                {item.notes ? <p>{item.notes}</p> : null}
                {item.reviewNotes ? <p>验收意见：{item.reviewNotes}</p> : null}
                {item.status === "SUBMITTED" ? (
                  <div className="evidence-actions">
                    <button
                      className="secondary-action button-reset"
                      type="button"
                      onClick={() => handleReviewEvidence(item.id, "CHANGES_REQUESTED")}
                      disabled={reviewingEvidenceId === item.id}
                    >
                      要求修改
                    </button>
                    <button
                      className="primary-action button-reset"
                      type="button"
                      onClick={() => handleReviewEvidence(item.id, "ACCEPTED")}
                      disabled={reviewingEvidenceId === item.id}
                    >
                      验收通过
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </aside>
      </section>
    </>
  );
}
