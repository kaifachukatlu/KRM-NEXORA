import type { Metadata } from "next";
import ProjectList from "@/components/ProjectList";

export const metadata: Metadata = {
  title: "Projects",
  description: "Hardware, AI and web projects built by the KRM NEXORA team, with real screens and photos.",
};

export default function ProjectsPage() {
  return (
    <div className="wrap inner">
      <div className="page-head">
        <h1>Our projects</h1>
        <p className="lead">Real screens, hardware photos and circuit diagrams from the projects themselves.</p>
      </div>
      <ProjectList />
    </div>
  );
}
