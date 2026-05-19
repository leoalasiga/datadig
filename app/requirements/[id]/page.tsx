import Link from "next/link";
import RequirementDetailClient from "./requirement-detail-client";

export default async function RequirementDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!id || id === "undefined") {
    return (
      <main className="platform-shell">
        <aside className="platform-nav" aria-label="需求平台导航">
          <strong>DataDig</strong>
          <nav>
            <Link href="/requirements">Inbox</Link>
          </nav>
        </aside>

        <section className="platform-main">
          <section className="work-panel">
            <p className="eyebrow">Invalid Link</p>
            <h1>无效需求链接</h1>
            <p>这条链接没有有效的需求 ID。请回到 Inbox 选择或创建一条需求。</p>
            <Link className="primary-action" href="/requirements">
              返回 Inbox
            </Link>
          </section>
        </section>
      </main>
    );
  }

  return (
    <main className="platform-shell">
      <aside className="platform-nav" aria-label="需求平台导航">
        <strong>DataDig</strong>
        <nav>
          <Link href="/requirements">Inbox</Link>
          <Link href={`/requirements/${id}`} aria-current="page">
            Requirement
          </Link>
          <Link href={`/requirements/${id}/delivery`}>Delivery</Link>
        </nav>
      </aside>

      <section className="platform-main">
        <RequirementDetailClient id={id} />
      </section>
    </main>
  );
}
