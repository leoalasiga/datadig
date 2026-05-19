"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { requirementIntakeQuestions } from "../../../../../src/domain/requirements/intake-questions.js";

export default function RequirementConversation({ workspaceId }: { workspaceId: string }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const current = requirementIntakeQuestions[step];
  const isLast = step === requirementIntakeQuestions.length - 1;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const answer = String(form.get("answer") || "").trim();

    if (!answer) {
      setError("先回答这个问题。");
      return;
    }

    const nextAnswers = {
      ...answers,
      [current.key]: answer
    };
    setAnswers(nextAnswers);
    setError("");

    if (!isLast) {
      setStep(step + 1);
      event.currentTarget.reset();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/requirements`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify(nextAnswers)
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "生成需求失败。");
      }

      router.push(`/requirements/${payload.requirement.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "生成需求失败。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="conversation-shell">
      <div className="conversation-thread">
        {requirementIntakeQuestions.slice(0, step + 1).map((question, index) => (
          <article className="message ai-message" key={question.key}>
            <strong>{question.role}</strong>
            <p>{question.prompt}</p>
            {answers[question.key] ? (
              <div className="message user-message">
                <strong>你</strong>
                <p>{answers[question.key]}</p>
              </div>
            ) : null}
            {index === step ? (
              <form className="conversation-form" onSubmit={handleSubmit}>
                {error ? <div className="form-error" role="alert">{error}</div> : null}
                <textarea name="answer" rows={4} placeholder={question.placeholder} />
                <div className="actions-row">
                  <button className="primary-action button-reset" type="submit" disabled={isSubmitting}>
                    {isLast ? (isSubmitting ? "生成中..." : "生成需求") : "继续"}
                  </button>
                </div>
              </form>
            ) : null}
          </article>
        ))}
      </div>
      <aside className="work-panel">
        <p className="eyebrow">Progress</p>
        <h2>{step + 1}/{requirementIntakeQuestions.length}</h2>
        <p>回答完后会生成一条字段完整的版本化需求，并进入详情页继续生成 PRD、Task Pack 和交付验收。</p>
      </aside>
    </section>
  );
}
