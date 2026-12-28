import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/site";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const groups: Record<string, string[]> = {
  Pending: ["Registered", "Requirement Review"],
  "In Development": ["Development", "Testing", "Documentation"],
  Completed: ["Completed"],
};

export default async function AdminDashboard({ searchParams }: PageProps<"/dashboard/admin">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = typeof params.status === "string" && params.status in groups ? params.status : "All";

  const projects = await prisma.projectRequest.findMany({ orderBy: { createdAt: "desc" } });
  const isType = (...words: string[]) => projects.filter((p) => words.some((w) => p.projectType.includes(w))).length;
  const inGroup = (g: string) => projects.filter((p) => groups[g].includes(p.status)).length;

  const stats: [string, number][] = [
    ["All registrations", projects.length],
    ["Software", isType("Software", "Web", "App")],
    ["Hardware", isType("Hardware", "IoT")],
    ["Pending", inGroup("Pending")],
    ["In development", inGroup("In Development")],
    ["Completed", inGroup("Completed")],
  ];

  const needle = q.toLowerCase();
  const shown = projects.filter(
    (p) =>
      (status === "All" || groups[status].includes(p.status)) &&
      (!q || [p.registrationId, p.fullName, p.mobileNumber, p.projectTitle].some((v) => v.toLowerCase().includes(needle))),
  );

  const href = (s: string) => {
    const next = new URLSearchParams();
    if (s !== "All") next.set("status", s);
    if (q) next.set("q", q);
    return `/dashboard/admin${next.size ? `?${next}` : ""}`;
  };

  return (
    <div className="wrap inner">
      <div className="page-head"><h1>Registrations</h1></div>

      <dl className="stats">
        {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>

      <div className="tools">
        <nav className="pills" aria-label="Filter by status">
          {["All", ...Object.keys(groups)].map((s) => (
            <Link key={s} href={href(s)} className="pill" aria-current={s === status ? "page" : undefined}>{s}</Link>
          ))}
        </nav>
        <form action="/dashboard/admin" className="search">
          {status !== "All" && <input type="hidden" name="status" value={status} />}
          <div className="field">
            <label htmlFor="q">Search ID, name, phone or title</label>
            <input id="q" name="q" type="search" className="input" defaultValue={q} key={q} />
          </div>
          <button className="btn btn-dark">Search</button>
        </form>
      </div>

      {shown.length === 0 ? (
        <p className="notice">No registrations match. {(q || status !== "All") && <Link className="link" href="/dashboard/admin">Show all</Link>}</p>
      ) : (
        <div className="scroll" tabIndex={0} role="region" aria-label="Registrations">
          <table>
            <thead><tr><th>Student</th><th>Project</th><th>Type</th><th>Status</th><th>Registered</th><th>ID</th></tr></thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.fullName}</strong><div className="muted small">{p.mobileNumber}</div></td>
                  <td className="clip"><Link className="link" href={`/dashboard/admin/project/${p.id}`}>{p.projectTitle}</Link><div className="muted small clip">{p.requirements}</div></td>
                  <td>{p.projectType}</td>
                  <td><span className={`tag${p.status === "Completed" ? " tag-done" : ""}`}>{p.status}</span></td>
                  <td>{formatDate(p.createdAt)}</td>
                  <td className="code">{p.registrationId.slice(0, 8)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
