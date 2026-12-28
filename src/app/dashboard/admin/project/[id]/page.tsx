import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProjectAdminDetails } from "@/app/actions";
import SubmitButton from "@/components/SubmitButton";
import { prisma } from "@/lib/prisma";
import { stages } from "@/lib/site";

export const dynamic = "force-dynamic";

function Rows({ items }: { items: [string, string][] }) {
  return (
    <dl className="rows">
      {items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "Not given"}</dd></div>)}
    </dl>
  );
}

export default async function AdminProjectDetail({ params }: PageProps<"/dashboard/admin/project/[id]">) {
  const { id } = await params;
  const project = await prisma.projectRequest.findUnique({ where: { id } });
  if (!project) notFound();

  const message = encodeURIComponent(
    `Hi ${project.fullName}, this is the KRM NEXORA team. We are reaching out regarding your project request for "${project.projectTitle}".`,
  );

  return (
    <div className="wrap inner">
      <div className="page-head">
        <Link href="/dashboard/admin" className="link">All registrations</Link>
        <h1>{project.projectTitle}</h1>
        <span className="tag">{project.status}</span>
      </div>

      {/* The key remounts the form after a save, so its fields show the saved values. */}
      <form key={project.updatedAt.getTime()} action={updateProjectAdminDetails.bind(null, project.id)} className="panel" style={{ marginBottom: 24 }}>
        <fieldset>
          <legend>Update progress</legend>
          <div className="fields">
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" className="input" defaultValue={project.status} required>
                {stages.map((s) => <option key={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="assignedTo">Assigned to</label>
              <select id="assignedTo" name="assignedTo" className="input" defaultValue={project.assignedTo || "Unassigned"}>
                {["Unassigned", "Kaif", "Rithik", "Medhas"].map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div className="field wide">
              <label htmlFor="deliverableLink">Link to finished files <span className="opt">(optional)</span></label>
              <input id="deliverableLink" type="url" name="deliverableLink" className="input" defaultValue={project.deliverableLink || ""} placeholder="https://drive.google.com/..." />
            </div>
            <div className="field wide">
              <label htmlFor="adminNotes">Private notes <span className="opt">(students can&apos;t see these)</span></label>
              <textarea id="adminNotes" name="adminNotes" className="input" rows={4} defaultValue={project.adminNotes || ""} />
            </div>
            <div className="wide btn-row" style={{ alignItems: "center" }}>
              <SubmitButton label="Save changes" pendingLabel="Saving…" />
              <span className="muted small">Saving emails the student their current status.</span>
            </div>
          </div>
        </fieldset>
      </form>

      <div className="two">
        <section className="panel">
          <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>Student</h2>
          <Rows items={[["Name", project.fullName], ["Mobile", project.mobileNumber], ["Email", project.emailAddress], ["College", project.college], ["Department", project.department], ["Year", project.yearSemester]]} />
          <div className="btn-row" style={{ marginTop: 20 }}>
            <a href={`https://wa.me/91${project.mobileNumber.replace(/\D/g, "").slice(-10)}?text=${message}`} target="_blank" rel="noopener noreferrer" className="btn btn-wa">WhatsApp</a>
            <a href={`tel:${project.mobileNumber}`} className="btn btn-line">Call</a>
          </div>
        </section>
        <section className="panel">
          <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>Request</h2>
          <Rows items={[["Type", project.projectType], ["Current state", project.projectStatus], ["Technology", project.techPreference], ["Budget", project.budgetRange], ["Needed by", project.expectedDate], ["Registration ID", project.registrationId]]} />
          <h3 style={{ margin: "20px 0 8px" }}>Requirements</h3>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{project.requirements}</p>
        </section>
      </div>
    </div>
  );
}
