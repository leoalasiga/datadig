import Link from "next/link";
import WorkspacesClient from "./workspaces-client";

export default function WorkspacesPage() {
  return (
    <main className="platform-shell">
      <aside className="platform-nav" aria-label="需求平台导航">
        <strong>DataDig</strong>
        <nav>
          <Link href="/workspaces" aria-current="page">
            Workspaces
          </Link>
        </nav>
      </aside>

      <section className="platform-main">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Project Workspaces</p>
            <h1>先创建项目工作空间</h1>
          </div>
          <Link className="primary-action" href="/workspaces/new">
            New Workspace
          </Link>
        </header>
        <WorkspacesClient />
      </section>
    </main>
  );
}
