import Link from "next/link";
import NewWorkspaceForm from "./new-workspace-form";

export default function NewWorkspacePage() {
  return (
    <main className="platform-shell">
      <aside className="platform-nav" aria-label="需求平台导航">
        <strong>DataDig</strong>
        <nav>
          <Link href="/workspaces">Workspaces</Link>
          <Link href="/workspaces/new" aria-current="page">
            New Workspace
          </Link>
        </nav>
      </aside>

      <section className="platform-main">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">New Workspace</p>
            <h1>创建项目工作空间</h1>
          </div>
        </header>
        <NewWorkspaceForm />
      </section>
    </main>
  );
}
