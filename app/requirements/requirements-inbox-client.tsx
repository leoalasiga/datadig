"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listStoredRequirements } from "../../src/domain/requirements/client-store.js";

export default function RequirementsInboxClient() {
  const [requirements, setRequirements] = useState<any[]>([]);

  useEffect(() => {
    setRequirements(listStoredRequirements(window.localStorage));
  }, []);

  if (requirements.length === 0) {
    return (
      <section className="work-panel">
        <p className="eyebrow">Empty Inbox</p>
        <h2>还没有需求</h2>
        <p>点击 New Requirement，先录入一条真实业务需求。</p>
      </section>
    );
  }

  return (
    <section className="requirements-list" aria-label="已创建需求">
      {requirements.map((requirement) => {
        const version = requirement.versions[0];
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
  );
}
