"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const tabs = ["Intake", "Clarification", "PRD", "Score", "Task Pack", "Delivery", "Activity"];

export default function RequirementDetailClient({ id }: { id: string }) {
  const [requirement, setRequirement] = useState<any | null | undefined>(undefined);
  const [artifact, setArtifact] = useState<any | null>(null);
  const [error, setError] = useState("");
  const [prdError, setPrdError] = useState("");
  const [isGeneratingPrd, setIsGeneratingPrd] = useState(false);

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

        const artifactResponse = await fetch(`/api/requirements/${id}/prd`, { cache: "no-store" });
        if (artifactResponse.status === 404) return;

        const artifactPayload = await artifactResponse.json();
        if (!artifactResponse.ok) {
          throw new Error(artifactPayload.message || "Failed to load PRD artifact.");
        }

        if (!cancelled) setArtifact(artifactPayload.artifact);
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

  if (error) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Load Failed</p>
        <h2>无法读取需求</h2>
        <p>{error}</p>
        <Link className="primary-action" href="/workspaces">
          返回 Workspaces
        </Link>
      </section>
    );
  }

  if (requirement === undefined) {
    return <section className="work-panel">正在读取需求...</section>;
  }

  if (requirement === null) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Not Found</p>
        <h2>没有找到这条需求</h2>
        <p>返回项目工作空间，重新创建或选择一条需求。</p>
        <Link className="primary-action" href="/workspaces">
          返回 Workspaces
        </Link>
      </section>
    );
  }

  async function handleGeneratePrd() {
    setPrdError("");
    setIsGeneratingPrd(true);

    try {
      const response = await fetch(`/api/requirements/${id}/prd`, {
        method: "POST"
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "生成 PRD 失败。");
      }

      setArtifact(payload.artifact);
      if (payload.requirement) setRequirement(payload.requirement);
    } catch (generateError) {
      setPrdError(generateError instanceof Error ? generateError.message : "生成 PRD 失败。");
    } finally {
      setIsGeneratingPrd(false);
    }
  }

  const version = requirement.versions.at(-1);
  const data = version.data;
  const prd = artifact?.prd;
  const report = artifact?.report;

  return (
    <>
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Requirement #{id}</p>
          <h1>{data.title || "未命名需求"}</h1>
        </div>
        <div className="actions-row">
          {requirement.workspaceId ? (
            <Link className="secondary-action" href={`/workspaces/${requirement.workspaceId}`}>
              返回项目
            </Link>
          ) : null}
          <span className="state-pill">{requirement.state}</span>
        </div>
      </header>

      <nav className="detail-tabs" aria-label="需求详情标签">
        {tabs.map((tab) => (
          <Link key={tab} href={tab === "Delivery" ? `/requirements/${id}/delivery` : `/requirements/${id}`}>
            {tab}
          </Link>
        ))}
      </nav>

      <section className="detail-layout">
        <article className="work-panel">
          <p className="eyebrow">Intake</p>
          <h2>{data.businessScenario || "还需要补充业务场景"}</h2>
          <dl className="field-list">
            <div>
              <dt>目标用户</dt>
              <dd>{data.targetUser || "未填写"}</dd>
            </div>
            <div>
              <dt>当前替代方案</dt>
              <dd>{data.currentWorkaround || "未填写"}</dd>
            </div>
            <div>
              <dt>期望结果</dt>
              <dd>{data.desiredOutcome || "未填写"}</dd>
            </div>
            <div>
              <dt>成功指标</dt>
              <dd>{data.successMetrics || "未填写"}</dd>
            </div>
            <div>
              <dt>约束</dt>
              <dd>{data.constraints || "未填写"}</dd>
            </div>
          </dl>
        </article>

        <aside className="work-panel">
          <p className="eyebrow">Next Action</p>
          <h2>{artifact ? "PRD 已生成" : "生成评分 PRD"}</h2>
          <p>把当前需求转换成可评分 PRD，并展示就绪门槛。后续 Task Pack 会从通过评分的 PRD 生成。</p>
          {prdError ? <div className="form-error" role="alert">{prdError}</div> : null}
          <button className="primary-action button-reset" type="button" onClick={handleGeneratePrd} disabled={isGeneratingPrd}>
            {isGeneratingPrd ? "生成中..." : artifact ? "重新生成 PRD" : "生成 PRD"}
          </button>
        </aside>
      </section>

      {artifact ? (
        <section className="detail-layout prd-workbench">
          <article className="work-panel">
            <p className="eyebrow">PRD Draft</p>
            <h2>{prd?.data?.idea || data.title || "未命名 PRD"}</h2>
            <pre className="markdown-preview">{prd?.markdown}</pre>
          </article>

          <aside className="work-panel">
            <p className="eyebrow">Score</p>
            <h2>{report?.score ?? 0}/100</h2>
            <p>{report?.band || "未评分"}</p>
            <div className="score-gates">
              {(report?.gates || []).map((gate: any) => (
                <div className="score-gate" key={gate.id}>
                  <strong>{gate.passed ? "通过" : "缺口"} · {gate.label}</strong>
                  <p>{gate.message}</p>
                </div>
              ))}
            </div>
          </aside>
        </section>
      ) : null}
    </>
  );
}
