import type { Metadata } from "next";
import { Assembly } from "@/components/Scenes";
import { prisma } from "@/lib/prisma";
import { site, stages } from "@/lib/site";

export const metadata: Metadata = { title: "Track a project", robots: { index: false } };

export default async function TrackPage({ searchParams }: PageProps<"/dashboard/student">) {
  const raw = (await searchParams).regId;
  const regId = typeof raw === "string" ? raw.trim() : "";
  const project = regId ? await prisma.projectRequest.findUnique({ where: { registrationId: regId } }) : null;
  const current = project ? stages.findIndex((s) => s.name === project.status) : -1;
  const finished = current === stages.length - 1;

  return (
    <div className="wrap inner">
      <div className="page-head">
        <h1>Track your project</h1>
        <p className="lead">Enter the registration ID from your confirmation page or email.</p>
      </div>

      <form action="/dashboard/student" className="search" style={{ maxWidth: 720, marginBottom: 40 }}>
        <div className="field">
          <label htmlFor="regId">Registration ID</label>
          <input id="regId" name="regId" className="input code" defaultValue={regId} required autoComplete="off" spellCheck={false} />
        </div>
        <button className="btn btn-dark">Track</button>
      </form>

      {regId && !project && (
        <p className="notice notice-bad" role="alert">We can&apos;t find that registration ID. Check that you copied all of it and try again.</p>
      )}

      {project && (
        <div className="form-layout">
          <section className="panel">
            <h2>{project.projectTitle}</h2>
            <p className="muted" style={{ marginTop: 8 }}>{project.projectType}, registered by {project.fullName}</p>
            <ol className="stages">
              {stages.map((s, i) => (
                <li key={s.name} className={i < current || finished ? "done" : i === current ? "now" : undefined} aria-current={i === current ? "step" : undefined}>
                  <strong>{s.name}</strong>
                  {i === current && <p>{finished ? "Your project is finished." : "We are working on this stage now."}</p>}
                </li>
              ))}
            </ol>
          </section>

          <aside className="side">
            <div className="side-scene"><Assembly count={current + 1} label={`A 3D device with ${current + 1} of ${stages.length} layers in place`} /></div>
            <div className="aside">
            {project.deliverableLink && (
              <>
                <h2>Your files are ready</h2>
                <a href={project.deliverableLink} target="_blank" rel="noopener noreferrer" className="btn btn-main">Download files</a>
              </>
            )}
            <h2>Something to add?</h2>
            <p>Send extra files or requirements on <a className="link" href={site.whatsapp.href}>WhatsApp</a> or email <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
