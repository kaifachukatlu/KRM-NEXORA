import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import { Gallery } from "@/components/Scenes";
import { coverOf, getProject, projects } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.title, description: project.summary, openGraph: { images: [coverOf(project)] } };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const at = projects.indexOf(project);
  const next = [1, 2, 3].map((n) => projects[(at + n) % projects.length]);

  return (
    <>
      <div className="show">
        <Gallery
          key={slug}
          color={project.color}
          shots={project.shots.map((s, i) => ({ src: `/projects/${slug}/${i + 1}.webp`, ratio: s.width / s.height }))}
          label={`Pictures of ${project.title} in 3D. The same pictures are listed further down the page.`}
        />
        <div className="wrap show-text">
          <h1>{project.title}</h1>
          <p>{project.kind}{project.shots.length > 1 && ". Drag to turn."}</p>
        </div>
      </div>
      <div className="wrap inner">

      <div className="case">
        <p className="case-text">{project.detail}</p>
        <dl className="facts">
          {project.highlight && <div><dt>Recognition and results</dt><dd>{project.highlight}</dd></div>}
          <div><dt>Built with</dt><dd>{project.tags.join(", ")}</dd></div>
          {project.role && <div><dt>Role</dt><dd>{project.role}</dd></div>}
          {project.link && (
            <a className="btn btn-dark" href={project.link} target="_blank" rel="noopener noreferrer">Visit live website</a>
          )}
        </dl>
      </div>

      <div className="shots">
        {project.shots.map((s, i) => (
          <figure key={s.alt} className={s.height > s.width ? "tall" : undefined}>
            <Image src={`/projects/${project.slug}/${i + 1}.webp`} alt={s.alt} width={s.width} height={s.height} sizes="(max-width: 760px) 100vw, 1240px" />
            <figcaption>{s.alt}</figcaption>
          </figure>
        ))}
      </div>

      <section style={{ marginTop: "clamp(56px, 8vw, 104px)" }}>
        <div className="head-row">
          <h2>More projects</h2>
          <Link href="/register" className="btn btn-main">Register your project</Link>
        </div>
        <ul className="work work-3">{next.map((p) => <ProjectCard key={p.slug} project={p} />)}</ul>
      </section>
      </div>
    </>
  );
}
