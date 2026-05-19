"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function WorkspacesClient() {
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspaces() {
      try {
        const response = await fetch("/api/workspaces", { cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message || "Failed to load workspaces.");
        }
        if (!cancelled) {
          setWorkspaces(payload.workspaces || []);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Failed to load workspaces.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadWorkspaces();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return <section className="work-panel">正在读取项目工作空间...</section>;
  }

  if (error) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Load Failed</p>
        <h2>无法读取项目工作空间</h2>
        <p>{error}</p>
      </section>
    );
  }

  if (workspaces.length === 0) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Empty</p>
        <h2>还没有项目工作空间</h2>
        <p>先创建一个项目。每个项目下面再通过对话式流程创建完整需求。</p>
      </section>
    );
  }

  return (
    <section className="requirements-list" aria-label="项目工作空间列表">
      {workspaces.map((workspace) => (
        <Link className="requirement-row" href={`/workspaces/${workspace.id}`} key={workspace.id}>
          <div>
            <strong>{workspace.name || "未命名项目"}</strong>
            <p>{workspace.goal || "还没有项目目标。"}</p>
          </div>
          <span>{workspace.owner || "未指定负责人"}</span>
        </Link>
      ))}
    </section>
  );
}
