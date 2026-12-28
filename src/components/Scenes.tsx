"use client";

import { useEffect, useRef } from "react";

/** Loads the 3D code only in the browser. Without WebGL the plain backdrop stays. */
function useScene(mount: (host: HTMLElement) => Promise<() => void>) {
  const host = useRef<HTMLDivElement>(null);
  const start = useRef(mount);
  useEffect(() => {
    let stop: (() => void) | undefined, left = false;
    start.current(host.current!).then((s) => { if (left) s(); else stop = s; }, () => undefined);
    return () => { left = true; stop?.(); };
  }, []);
  return host;
}

export function Assembly({ count, label }: { count: number; label: string }) {
  const now = useRef(count);
  useEffect(() => { now.current = count; }, [count]);
  const host = useScene(async (el) => (await import("@/three/small")).mountAssembly(el, () => now.current));
  return <div ref={host} className="scene" role="img" aria-label={label} />;
}

export function Gallery({ shots, color, label }: { shots: { src: string; ratio: number }[]; color: string; label: string }) {
  const host = useScene(async (el) => (await import("@/three/small")).mountGallery(el, shots, color));
  return <div ref={host} className="scene scene-drag" role="img" aria-label={label} style={{ "--field": color } as React.CSSProperties} />;
}
