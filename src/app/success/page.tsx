import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/site";

export const metadata: Metadata = { title: "Request received", robots: { index: false } };

export default async function SuccessPage({ searchParams }: PageProps<"/success">) {
  const { id } = await searchParams;
  if (typeof id !== "string") notFound();

  const project = await prisma.projectRequest.findUnique({ where: { registrationId: id } });
  if (!project) notFound();

  const message = encodeURIComponent(`🚀 *New Project Registration* 🚀

*Registration ID:* ${project.registrationId.slice(0, 8)}
*Name:* ${project.fullName}
*Project Type:* ${project.projectType}
*Phone:* ${project.mobileNumber}

Hi KRM NEXORA! I just registered this project on the portal. Please check the details.`);

  return (
    <div className="wrap inner">
      <div className="page-head">
        <h1>We have your project request</h1>
        <p className="lead">Keep your registration ID. You need it to track the project.</p>
      </div>

      <div className="form-layout">
        <div className="panel">
          <dl className="rows">
            <div><dt>Registration ID</dt><dd className="code">{project.registrationId}</dd></div>
            <div><dt>Project</dt><dd>{project.projectTitle}</dd></div>
            <div><dt>Type</dt><dd>{project.projectType}</dd></div>
            <div><dt>Name</dt><dd>{project.fullName}</dd></div>
            <div><dt>Mobile</dt><dd>{project.mobileNumber}</dd></div>
            <div><dt>Sent on</dt><dd>{formatDate(project.createdAt)}</dd></div>
          </dl>
          <div className="btn-row" style={{ marginTop: 24 }}>
            <Link href={`/dashboard/student?regId=${project.registrationId}`} className="btn btn-dark">Track this project</Link>
            <Link href="/" className="btn btn-line">Go to the home page</Link>
          </div>
        </div>

        <aside className="aside">
          <h2>Last step: message us on WhatsApp</h2>
          <p>It tells us straight away, and you can attach your files there.</p>
          <a href={`https://wa.me/919441205786?text=${message}`} target="_blank" rel="noopener noreferrer" className="btn btn-wa">Message 94412 05786</a>
          <a href={`https://wa.me/916304457355?text=${message}`} target="_blank" rel="noopener noreferrer" className="btn btn-wa">Message 63044 57355</a>
        </aside>
      </div>
    </div>
  );
}
