import Link from "next/link";

export default function RequirementsInboxPage() {
  return (
    <main className="platform-shell">
      <aside className="platform-nav" aria-label="需求平台导航">
        <strong>DataDig</strong>
        <nav>
          <Link href="/workspaces">
            Workspaces
          </Link>
        </nav>
      </aside>

      <section className="platform-main">
        <section className="work-panel">
          <p className="eyebrow">Flow Changed</p>
          <h1>先进入项目工作空间</h1>
          <p>需求必须属于某个项目。请先创建或选择项目工作空间，再通过对话式流程创建完整需求。</p>
          <Link className="primary-action" href="/workspaces">
            前往 Workspaces
          </Link>
        </section>
      </section>
    </main>
  );
}
