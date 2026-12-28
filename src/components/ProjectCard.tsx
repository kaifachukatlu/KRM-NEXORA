"use client";

import Image from "next/image";
import Link from "next/link";
import { coverOf, type Project } from "@/lib/projects";

export default function ProjectCard({ project }: { project: Project }) {
  const tilt = (e: React.PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", String((e.clientX - r.left) / r.width - 0.5));
    e.currentTarget.style.setProperty("--y", String((e.clientY - r.top) / r.height - 0.5));
  };
  const rest = (e: React.PointerEvent<HTMLLIElement>) => {
    e.currentTarget.style.removeProperty("--x");
    e.currentTarget.style.removeProperty("--y");
  };

  return (
    <li className="job" onPointerMove={tilt} onPointerLeave={rest} style={{ "--field": project.color } as React.CSSProperties}>
      <div className="job-body">
        <Image src={coverOf(project)} alt="" width={1600} height={1200} sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 410px" />
        <div className="job-text">
          <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
          <p>{project.summary}</p>
          {project.highlight && <p className="flag">{project.highlight}</p>}
          {project.link && <a className="live" href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`Visit the ${project.title} website (opens in a new tab)`}>Visit live website</a>}
        </div>
      </div>
    </li>
  );
}
