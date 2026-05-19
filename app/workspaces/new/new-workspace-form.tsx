"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function NewWorkspaceForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();

    if (!name) {
      setError("先填写项目名称。");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/workspaces", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          name,
          owner: String(form.get("owner") || ""),
          goal: String(form.get("goal") || "")
        })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "创建工作空间失败。");
      }

      router.push(`/workspaces/${payload.workspace.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "创建工作空间失败。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="requirement-form" onSubmit={handleSubmit}>
      {error ? <div className="form-error" role="alert">{error}</div> : null}
      <label>
        项目名称
        <input name="name" placeholder="例：会员增长项目" />
      </label>
      <label>
        项目负责人
        <input name="owner" placeholder="例：产品负责人 / 业务负责人" />
      </label>
      <label>
        项目目标
        <textarea name="goal" rows={4} placeholder="这个项目要达成什么业务结果？" />
      </label>
      <div className="actions-row">
        <button className="primary-action button-reset" type="submit">
          {isSubmitting ? "创建中..." : "创建工作空间"}
        </button>
      </div>
    </form>
  );
}
