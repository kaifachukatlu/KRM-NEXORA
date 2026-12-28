"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { coverOf, projects } from "@/lib/projects";
import { site, stages } from "@/lib/site";
import type { HomeState } from "@/three/home";

const services = [
  ["Interfaces and dashboards", "Admin panels, charts and clean screens people understand straight away."],
  ["Web and mobile apps", "Full-stack web apps, desktop software, and apps for Android and iOS."],
  ["AI and machine learning", "Trained models, computer vision, language tools and data science."],
  ["Hardware and IoT", "Arduino, ESP32 and Raspberry Pi builds with real sensors."],
  ["Reports and slides", "IEEE-standard reports, documentation and decks for your reviews and viva."],
  ["Upgrades to what you have", "Keep your working code and give it a new shell: better design, better features."],
];

const founders = [
  ["Kaif", "Lead developer and founder", "Full-stack web development, AI/ML integrations and interface design."],
  ["Rithik", "Co-founder and tech lead", "Backend architecture, database modelling and cloud deployments."],
  ["Medhas", "Co-founder and hardware specialist", "IoT systems, Arduino setups and sensor fusion."],
];

const screens = ["skillorbit/1", "krishigate/1", "vitasense/1", "neuroscreen/1", "animal-health-detector/1"].map((s) => `/projects/${s}.webp`);

export default function HomeExperience() {
  const canvas = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLElement>(null), ring = useRef<HTMLElement>(null), process = useRef<HTMLElement>(null);
  const cover = useRef<HTMLElement>(null), end = useRef<HTMLElement>(null);
  const [now, setNow] = useState<HomeState>({ layer: 0, project: 0, step: 0 });

  useEffect(() => {
    let stop: (() => void) | undefined, left = false;
    import("@/three/home").then(({ mountHome }) => {
      if (left) return;
      stop = mountHome(
        canvas.current!,
        { layers: layers.current!, projects: ring.current!, process: process.current!, cover: cover.current!, end: end.current! },
        projects.map((p) => ({ cover: coverOf(p), color: p.color })),
        screens,
        setNow,
      );
    }).catch(() => { document.documentElement.dataset.flat = "true"; });
    return () => { left = true; stop?.(); delete document.documentElement.dataset.flat; };
  }, []);

  /** Scrolls a pinned section to one of its items. */
  const go = (section: React.RefObject<HTMLElement | null>, at: number) => {
    const s = section.current!;
    window.scrollTo({ top: s.offsetTop + (s.offsetHeight - window.innerHeight) * at, behavior: "smooth" });
  };
  const toProject = (i: number) => go(ring, i / (projects.length - 1));
  const project = projects[now.project];
  const swipe = useRef<number | null>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const r = ring.current!.getBoundingClientRect(), by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!by || r.top > 1 || r.bottom < window.innerHeight - 1) return;
      const at = Math.min(projects.length - 1, Math.max(0, now.project + by));
      window.scrollTo({ top: ring.current!.offsetTop + ((ring.current!.offsetHeight - window.innerHeight) * at) / (projects.length - 1), behavior: "smooth" });
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [now.project]);

  return (
    <div className="home">
      <div ref={canvas} className="world" aria-hidden="true" />

      <section className="act act-hero">
        <div className="wrap">
          <div className="copy">
            <h1>We build your college project with you</h1>
            <p>Software, hardware, IoT, AI and mobile apps, with the report and slides to go with them.</p>
            <div className="btn-row">
              <Link href="/register" className="btn btn-main">Register your project</Link>
              <button type="button" className="btn btn-line" onClick={() => go(layers, 0.02)}>Take it apart</button>
            </div>
          </div>
        </div>
      </section>

      <section className="act-long" id="services" ref={layers} style={{ height: "520vh" }}>
        <div className="pin">
          <div className="wrap">
            <div className="copy">
              <h2>Everything inside a good project</h2>
              <ol className="stack">
                {services.map(([title, text], i) => (
                  <li key={title} data-on={i === now.layer}>
                    <button type="button" onClick={() => go(layers, (i + 0.5) / services.length)} aria-current={i === now.layer || undefined}>{title}</button>
                    <div><p>{text}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="act-long" ref={ring} style={{ height: "900vh" }} aria-label="Projects">
        <div
          className="pin pin-ring"
          onTouchStart={(e) => { swipe.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const by = e.changedTouches[0].clientX - (swipe.current ?? 0);
            if (Math.abs(by) > 45) toProject(Math.min(projects.length - 1, Math.max(0, now.project - Math.sign(by))));
          }}
        >
          <Link href={`/projects/${project.slug}`} className="ring-hit" aria-hidden="true" tabIndex={-1} />
          <div className="wrap ring-copy">
            <div key={project.slug} className="ring-text">
              <h2>{project.title}</h2>
              <p>{project.summary}</p>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-line btn-round" aria-label="Previous project" disabled={now.project === 0} onClick={() => toProject(now.project - 1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <button type="button" className="btn btn-line btn-round" aria-label="Next project" disabled={now.project === projects.length - 1} onClick={() => toProject(now.project + 1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
              <Link href={`/projects/${project.slug}`} className="btn btn-main">Open project</Link>
              {project.link && <a href={project.link} target="_blank" rel="noopener noreferrer" className="btn btn-line">Live website</a>}
              <Link href="/projects" className="btn btn-line ring-all">All {projects.length}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="act-long" id="process" ref={process} style={{ height: "520vh" }}>
        <div className="pin">
          <div className="wrap">
            <div className="copy">
              <h2>Then we put it together</h2>
              <ol className="stack">
                {stages.map((s, i) => (
                  <li key={s.name} data-on={i === now.step} data-done={i < now.step}>
                    <button type="button" onClick={() => go(process, (i + 0.5) / stages.length)} aria-current={i === now.step || undefined}>{s.name}</button>
                    <div><p>{s.note}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="cover" ref={cover}>
        <div className="wrap">
          <h2>The people who build it</h2>
          <ul className="people">
            {founders.map(([name, role, text]) => (
              <li key={name}><h3>{name}</h3><strong>{role}</strong><p>{text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="act act-end" ref={end}>
        <div className="wrap">
          <h2>Your project goes here</h2>
          <div className="btn-row">
            <Link href="/register" className="btn btn-dark">Register your project</Link>
            <a href={site.whatsapp.href} className="btn btn-line">WhatsApp {site.whatsapp.label}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
