import Link from "next/link";
import RequirementConversation from "./requirement-conversation";

export default async function NewWorkspaceRequirementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="platform-shell">
      <aside className="platform-nav" aria-label="需求平台导航">
        <strong>DataDig</strong>
        <nav>
          <Link href="/workspaces">Workspaces</Link>
          <Link href={`/workspaces/${id}`}>Workspace</Link>
          <Link href={`/workspaces/${id}/requirements/new`} aria-current="page">
            New Requirement
          </Link>
        </nav>
      </aside>

      <section className="platform-main">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Conversational Requirement</p>
            <h1>对话式创建完整需求</h1>
          </div>
        </header>
        <RequirementConversation workspaceId={id} />
      </section>
    </main>
  );
}
