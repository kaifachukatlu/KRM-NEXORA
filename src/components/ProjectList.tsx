"use client";

import { useState } from "react";
import ProjectCard from "./ProjectCard";
import { categories, projects, type Category } from "@/lib/projects";

export default function ProjectList() {
  const [active, setActive] = useState<Category | "All">("All");
  const shown = active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <>
      <div className="pills" role="group" aria-label="Filter projects" style={{ marginBottom: 40 }}>
        {(["All", ...categories] as const).map((c) => (
          <button key={c} type="button" className="pill" aria-pressed={active === c} onClick={() => setActive(c)}>{c}</button>
        ))}
      </div>
      <ul className="work work-3" aria-live="polite">
        {shown.map((p) => <ProjectCard key={p.slug} project={p} />)}
      </ul>
    </>
  );
}
