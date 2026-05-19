import Link from "next/link";

export default function HomePage() {
  return (
    <main className="platform-shell platform-home">
      <section className="home-panel">
        <p className="eyebrow">DataDig Requirements</p>
        <h1>需求到交付闭环工作台</h1>
        <p>
          把粗糙业务需求澄清成可评分 PRD，生成 Task Pack，并用交付证据完成验收。
        </p>
        <Link className="primary-action" href="/workspaces">
          进入项目工作空间
        </Link>
      </section>
    </main>
  );
}
