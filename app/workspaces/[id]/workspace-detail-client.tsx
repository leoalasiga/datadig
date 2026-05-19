"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function WorkspaceDetailClient({ id }: { id: string }) {
  const [workspace, setWorkspace] = useState<any | null | undefined>(undefined);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspace() {
      try {
        const [workspaceResponse, requirementsResponse] = await Promise.all([
          fetch(`/api/workspaces/${id}`, { cache: "no-store" }),
          fetch(`/api/workspaces/${id}/requirements`, { cache: "no-store" })
        ]);
        const workspacePayload = await workspaceResponse.json();

        if (workspaceResponse.status === 404) {
          if (!cancelled) setWorkspace(null);
          return;
        }
        if (!workspaceResponse.ok) {
          throw new Error(workspacePayload.message || "Failed to load workspace.");
        }

        const requirementsPayload = await requirementsResponse.json();
        if (!requirementsResponse.ok) {
          throw new Error(requirementsPayload.message || "Failed to load requirements.");
        }

        if (!cancelled) {
          setWorkspace(workspacePayload.workspace);
          setRequirements(requirementsPayload.requirements || []);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Failed to load workspace.");
        }
      }
    }

    loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Load Failed</p>
        <h1>无法读取项目工作空间</h1>
        <p>{error}</p>
        <Link className="primary-action" href="/workspaces">
          返回 Workspaces
        </Link>
      </section>
    );
  }

  if (workspace === undefined) {
    return <section className="work-panel">正在读取项目工作空间...</section>;
  }

  if (workspace === null) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Not Found</p>
        <h1>没有找到项目工作空间</h1>
        <Link className="primary-action" href="/workspaces">
          返回 Workspaces
        </Link>
      </section>
    );
  }

  return (
    <>
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>{workspace.name || "未命名项目"}</h1>
          <p className="header-copy">{workspace.goal || "还没有项目目标。"}</p>
        </div>
        <Link className="primary-action" href={`/workspaces/${workspace.id}/requirements/new`}>
          对话创建需求
        </Link>
      </header>

      {requirements.length === 0 ? (
        <section className="work-panel">
          <p className="eyebrow">Requirements</p>
          <h2>这个项目还没有需求</h2>
          <p>下一步应该通过对话式流程，把业务目标、用户、约束、验收标准补齐成一份完整需求。</p>
        </section>
      ) : (
        <section className="requirements-list" aria-label="项目需求列表">
          {requirements.map((requirement) => {
            const version = requirement.versions.at(-1);
            return (
              <Link className="requirement-row" href={`/requirements/${requirement.id}`} key={requirement.id}>
                <div>
                  <strong>{version.data.title || "未命名需求"}</strong>
                  <p>{version.data.businessScenario || "还没有业务场景描述。"}</p>
                </div>
                <span>{requirement.state}</span>
              </Link>
            );
          })}
        </section>
      )}
    </>
  );
}
