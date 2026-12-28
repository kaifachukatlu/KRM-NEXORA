import * as THREE from "three";
import { buildDevice, buildParts, plate } from "./device";
import { createStage, damp } from "./stage";

const image = (url: string, w: number) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;

/** The device putting itself together. `count()` says how many of its six layers are in. */
export function mountAssembly(host: HTMLElement, count: () => number) {
  const device = buildDevice(), parts = buildParts(9);
  const arrive = [0, 0, 0, 0, 0, 0];
  let open = 0.5;
  const stage = createStage(host, (t, dt) => {
    const n = count();
    arrive.forEach((v, i) => { arrive[i] = damp(v, i < n ? 1 : 0, 3.2, dt); });
    open = damp(open, n >= 6 ? 0 : 0.34, 3, dt);
    device.root.rotation.set(-0.78 + open * -0.3 + (n >= 6 ? 0.35 : 0) - stage.pointer.y * 0.15, stage.pointer.x * 0.25, 0.42 + Math.sin(t * 0.4) * 0.12);
    device.root.position.y = Math.sin(t * 0.9) * 0.06;
    const fit = Math.min(1, stage.camera.aspect * 1.02);
    device.root.scale.setScalar(1.12 * fit);
    device.update({ time: t, dt, explode: open, arrive, focus: -1 });
    parts.update(t, 0, 1, true);
  });
  stage.load(image("/projects/skillorbit/1.webp", 1200), (t) => device.show(t));
  stage.setBackdrop(new THREE.Color("#1b7a67"), new THREE.Color("#04110f"));
  stage.scene.add(device.root, parts.group);
  return () => stage.dispose();
}

/** A project's own pictures as slabs in a triangle: one in front, the others behind it on each side. Drag to turn them. */
export function mountGallery(host: HTMLElement, shots: { src: string; ratio: number }[], color: string) {
  const root = new THREE.Group(), parts = buildParts(14);
  let spin = 0, held = false, lastX = 0, push = 0, front = 0, sway = 0;
  const cards: { arm: THREE.Group; face: THREE.MeshStandardMaterial; ready: boolean; grow: number }[] = [];
  const turn = (Math.PI * 2) / shots.length;
  const size = (ratio: number) => { const h = ratio >= 1 ? Math.min(3.9, 6 / ratio) : 4.3; return [h * ratio, h]; };
  const widest = Math.max(...shots.map((s) => size(s.ratio)[0]));
  const stage = createStage(host, (t, dt) => {
    if (!held) {
      push *= Math.exp(-3 * dt);
      const idle = stage.calm ? 0 : Math.sin(t * 0.35) * 0.32;
      front = damp(front, Math.round((spin + push) / turn) * turn, 3, dt);
      spin = damp(spin, front, 5, dt) + push * dt;
      sway = idle;
    }
    const tall = stage.camera.aspect < 1;
    cards.forEach((c, i) => {
      const off = i * turn + spin, x = Math.sin(off), behind = (1 - Math.cos(off)) / 2;
      c.arm.position.set(x * widest * (tall ? 0.36 : 0.74), behind * (tall ? 2 : 0.55), -behind * 3.4);
      c.arm.rotation.y = x * -0.42;
      c.face.emissiveIntensity = 0.78 - behind * 0.42; // the cards behind sit in shade
      c.grow = damp(c.grow, c.ready ? 1 : 0, 6, dt);
      c.arm.visible = c.grow > 0.01;
      c.arm.scale.setScalar(Math.max(0.001, c.grow));
    });
    root.rotation.y = sway * 0.5 - 0.06;
    root.rotation.x = 0.06 - stage.pointer.y * 0.08;
    root.position.y = (tall ? 0.75 : 0.3) + Math.sin(t * 0.8) * 0.06;
    root.scale.setScalar(Math.min(tall ? 0.62 : 0.84, (stage.camera.aspect * 5) / widest));
    parts.update(t, 0, 1, true);
  });
  const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  blank.needsUpdate = true;
  shots.forEach((s) => {
    const [w, h] = size(s.ratio);
    const m = new THREE.Mesh(
      plate(w, h, 0.12, 0.1, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x4a4a4a, map: blank, emissive: 0xffffff, emissiveMap: blank, emissiveIntensity: 0.78, roughness: 0.3 }),
    );
    m.castShadow = true;
    const card = { arm: new THREE.Group(), face: m.material, ready: false, grow: 0 };
    card.arm.add(m);
    cards.push(card);
    // The files are already small, so they load directly instead of waiting to be resized.
    stage.load(s.src, (t) => { m.material.map = m.material.emissiveMap = t; card.ready = true; });
    root.add(card.arm);
  });
  const down = (e: PointerEvent) => { held = true; lastX = e.clientX; push = 0; host.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (held) { const d = (e.clientX - lastX) * 0.007; spin += d; push = d * 40; lastX = e.clientX; } };
  const up = () => { if (!held) return; held = false; front = Math.round((spin + push * 0.3) / turn) * turn; push = 0; };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  const c = new THREE.Color(color);
  stage.setBackdrop(c.clone(), c.clone().multiplyScalar(0.07));
  stage.scene.add(root, parts.group);
  return () => {
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerup", up);
    host.removeEventListener("pointercancel", up);
    stage.dispose();
  };
}
