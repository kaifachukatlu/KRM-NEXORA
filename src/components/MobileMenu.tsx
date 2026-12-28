"use client";

import Link from "next/link";
import { useRef } from "react";

export default function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");

  return (
    <details
      className="menu"
      ref={menu}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <summary><span className="when-shut">Menu</span><span className="when-open">Close</span></summary>
      <nav aria-label="Main">
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>
        ))}
        <Link href="/register" className="btn btn-main" onClick={close}>Register a project</Link>
      </nav>
    </details>
  );
}
