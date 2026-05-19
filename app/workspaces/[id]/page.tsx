import Link from "next/link";
import WorkspaceDetailClient from "./workspace-detail-client";

export default async function WorkspaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="platform-shell">
      <aside className="platform-nav" aria-label="需求平台导航">
        <strong>DataDig</strong>
        <nav>
          <Link href="/workspaces">Workspaces</Link>
          <Link href={`/workspaces/${id}`} aria-current="page">
            Workspace
          </Link>
        </nav>
      </aside>

      <section className="platform-main">
        <WorkspaceDetailClient id={id} />
      </section>
    </main>
  );
}
