import * as THREE from "three";
import { buildDevice, buildParts, plate } from "./device";
import { clamp01, createStage, damp, lerp, smooth } from "./stage";

export interface HomeSections { layers: HTMLElement; projects: HTMLElement; process: HTMLElement; cover: HTMLElement; end: HTMLElement }
export interface HomeState { layer: number; project: number; step: number }

/** Front to back, matching the services list on the page. */
const focusOrder = [5, 3, 2, 1, 4, 0];
const image = (url: string, w: number) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;

type Pose = [x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number];
const wide: Record<string, Pose> = {
  hero: [2.35, 0, 0, -0.3, -0.52, 0.1, 1.04],
  layers: [2.1, -0.15, -0.6, -1.02, 0, 0.52, 0.9],
  process: [2.3, -0.1, 0, -0.78, 0, 0.42, 0.98],
  end: [0, 0.95, 0, -0.42, 0, 0, 0.92],
};
const tall: Record<string, Pose> = {
  hero: [0, 1.55, 0, -0.38, -0.42, 0.1, 0.58],
  layers: [0, 1.4, 0, -1.0, 0, 0.5, 0.4],
  process: [0, 1.6, 0, -0.78, 0, 0.42, 0.54],
  end: [0, 1.3, 0, -0.42, 0, 0, 0.62],
};

export function mountHome(
  host: HTMLElement,
  el: HomeSections,
  projects: { cover: string; color: string }[],
  screens: string[],
  onState: (s: HomeState) => void,
) {
  const device = buildDevice(), parts = buildParts(window.innerWidth < 820 ? 12 : 24);
  const ring = new THREE.Group();
  const R = 8.2, step = (Math.PI * 2) / projects.length;
  const frontShape = plate(3.96, 2.97, 0.14, 0.1, 0.02);
  // A stand-in picture, so swapping in the real one does not rebuild the material.
  const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  blank.needsUpdate = true;
  const slabs = projects.map((p, i) => {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0, map: blank, emissiveMap: blank });
    const mesh = new THREE.Mesh(frontShape, mat);
    const arm = new THREE.Group();
    arm.rotation.y = i * step;
    arm.add(mesh);
    ring.add(arm);
    return { mesh, mat, near: 0, loaded: 0, color: new THREE.Color(p.color) };
  });

  const pictures: THREE.Texture[] = [];
  let asked = false;
  const loadRing = () => {
    asked = true;
    slabs.forEach((s, i) => stage.load(image(projects[i].cover, 1080), (t) => { s.mat.map = s.mat.emissiveMap = t; s.loaded = 1; }));
  };

  const tone = (hex: string) => new THREE.Color(hex);
  const glow = tone("#17695a"), edge = tone("#04110f");
  const looks = {
    hero: [tone("#1b7a67"), tone("#04110f")], layers: [tone("#b4491a"), tone("#1a0a05")],
    process: [tone("#1d6f8a"), tone("#041019")], end: [tone("#ff7a2b"), tone("#d14e12")],
  };
  const pose: Pose = [...wide.hero], target: Pose = [...wide.hero];
  const now = { explode: 0, turn: 0, ring: 0, arrive: [1, 1, 1, 1, 1, 1] };
  let state: HomeState = { layer: 0, project: 0, step: 0 }, nextScreen = 0, screenAt = 0, first = true;
  const tG = new THREE.Color(), tE = new THREE.Color();

  // On phones the text sits at the bottom, so the device is sized to fit the space above it.
  const panels = [el.layers.previousElementSibling as HTMLElement, el.layers, el.process].map((s) => ({
    box: s.querySelector<HTMLElement>(".pin") ?? s, copy: s.querySelector<HTMLElement>(".copy")!, tallest: 0,
  }));
  let width = 0;
  const HEADER = 76, VIEW = 2 * 12 * Math.tan((16 * Math.PI) / 180);
  const above = (i: number, [x, , z, rx, ry, rz, s]: Pose, heightPerScale: number): Pose => {
    const p = panels[i], full = host.clientHeight;
    p.tallest = Math.max(p.tallest, p.copy.offsetHeight);
    const free = Math.max(90, p.box.clientHeight - 28 - p.tallest - HEADER);
    const fit = Math.min(s * Math.min(1.7, host.clientWidth / full / 0.51), ((free / full) * 0.94) / heightPerScale);
    return [x, (0.5 - (HEADER + free / 2) / full) * VIEW, z, rx, ry, rz, fit];
  };

  const stage = createStage(host, (t, dt) => {
    const vh = window.innerHeight;
    const read = (e: HTMLElement) => {
      const r = e.getBoundingClientRect();
      return { into: smooth(1 - r.top / vh), p: clamp01(-r.top / Math.max(1, r.height - vh)), r };
    };
    const layers = read(el.layers), ringS = read(el.projects), process = read(el.process), cover = read(el.cover), end = read(el.end);
    if (!first && cover.r.top <= 0 && cover.r.bottom >= vh) return false;
    if (!asked && (layers.into > 0 || t > 0.6)) loadRing();

    // Which item each section is on
    const at = (p: number, n: number) => Math.min(n - 1, Math.floor(p * n));
    const next = { layer: at(layers.p, 6), project: Math.round(ringS.p * (projects.length - 1)), step: at(process.p, 6) };
    if (first || next.layer !== state.layer || next.project !== state.project || next.step !== state.step) onState((state = next));

    // Device pose
    let set = wide;
    if (stage.camera.aspect < 0.95) {
      if (width !== host.clientWidth) { width = host.clientWidth; panels.forEach((p) => { p.tallest = 0; }); }
      set = { hero: above(0, tall.hero, 0.56), layers: above(1, tall.layers, 1.02), process: above(2, tall.process, 0.62), end: tall.end };
    }
    const mixes: [Pose, number][] = [[set.layers, layers.into], [set.process, process.into], [set.end, end.into]];
    for (let i = 0; i < 7; i++) target[i] = mixes.reduce((v, [p, k]) => lerp(v, p[i], k), set.hero[i]);
    if (set === wide) {
      // Squarer windows show less width, so shrink the device to stay clear of the text.
      target[0] *= Math.min(1, stage.camera.aspect / 1.5);
      target[6] *= Math.min(1, stage.camera.aspect / 1.75);
    }
    const gone = ringS.into * (1 - process.into);
    if (process.into < 0.01 && ringS.p < 0.5) target[1] += ringS.into * 8;
    else target[1] -= gone * 8;
    target[5] += layers.p * 0.55 * layers.into * (1 - process.into) + process.p * -0.5 * process.into * (1 - end.into);
    if (gone > 0.98 && Math.abs(pose[1] - target[1]) > 9) pose[1] = target[1];
    for (let i = 0; i < 7; i++) pose[i] = first ? target[i] : damp(pose[i], target[i], 9, dt);

    const inEnd = end.into;
    now.explode = damp(now.explode, lerp(smooth(layers.into * 1.1) * (1 - process.into), 0.3 * (1 - smooth(process.p * 6 - 5)), process.into) * (1 - inEnd), 6, dt);
    for (let i = 0; i < 6; i++) {
      const goal = process.into > 0.35 && inEnd < 0.3 ? clamp01(process.p * 6 - i + 0.55) : process.into > 0.05 && inEnd < 0.3 && gone > 0.5 ? 0 : 1;
      now.arrive[i] = damp(now.arrive[i], goal, 6, dt);
    }
    const drift = stage.calm ? 0 : 1, live = 1 - layers.into + inEnd;
    device.root.position.set(pose[0], pose[1] + Math.sin(t * 0.9) * 0.07 * drift, pose[2]);
    device.root.rotation.set(
      pose[3] - stage.pointer.y * 0.16,
      pose[4] + stage.pointer.x * 0.28 + Math.sin(t * 0.45) * 0.12 * live * drift,
      pose[5],
    );
    device.root.scale.setScalar(pose[6]);
    device.root.visible = gone < 0.99;
    if (t - screenAt > 4.5) {
      const next = pictures[(nextScreen + 1) % screens.length];
      if (next && pictures[0]) { device.show(next); nextScreen++; }
      screenAt = t;
    }
    const inLayers = layers.into > 0.6 && ringS.into < 0.3;
    device.update({ time: t, dt, explode: now.explode, arrive: now.arrive, focus: inLayers ? focusOrder[state.layer] : -1 });

    // Project ring
    now.ring = damp(now.ring, gone, 5, dt);
    ring.visible = now.ring > 0.01;
    if (ring.visible) {
      const small = set !== wide;
      const along = ringS.p * (projects.length - 1), whole = Math.floor(along);
      now.turn = damp(now.turn, whole + smooth((along - whole - 0.22) / 0.56), 11, dt);
      ring.position.set(0, (small ? 1.15 : 0.62) - (1 - smooth(now.ring)) * 7, small ? -13.5 : -6.7);
      ring.rotation.set(0.03 - stage.pointer.y * 0.03, -now.turn * step + stage.pointer.x * 0.05, 0);
      slabs.forEach((s, i) => {
        const side = ((i - now.turn + projects.length * 1.5) % projects.length) - projects.length / 2, off = Math.abs(side);
        s.near = smooth(1 - off);
        s.mesh.position.set(0, Math.sin(i * 1.7 + t * 0.6) * 0.09 * (1 - s.near) * drift + (1 - s.near) * (i % 2 ? 0.28 : -0.28), R + s.near * 1.1);
        s.mesh.rotation.set(-stage.pointer.y * 0.18 * s.near, stage.pointer.x * 0.3 * s.near + Math.sin(Math.min(1, off) * Math.PI) * Math.sign(side) * 0.6, 0);
        const v = lerp(0.1, 0.3, s.near) * (off < 4 ? 1 : 0.5);
        s.mat.color.setScalar(v);
        s.mat.emissiveIntensity = s.loaded * lerp(0.14, 0.6, s.near);
      });
    }

    // Backdrop follows the section, and each project's own colour
    tG.copy(looks.hero[0]).lerp(looks.layers[0], layers.into);
    tE.copy(looks.hero[1]).lerp(looks.layers[1], layers.into);
    const c = slabs[state.project].color;
    tG.lerp(c, ringS.into * 0.92);
    tE.lerp(tmp.copy(c).multiplyScalar(0.07), ringS.into);
    tG.lerp(looks.process[0], process.into).lerp(looks.end[0], inEnd);
    tE.lerp(looks.process[1], process.into).lerp(looks.end[1], inEnd);
    const k = first ? 1 : 1 - Math.exp(-4 * dt);
    glow.lerp(tG, k); edge.lerp(tE, k);
    stage.setBackdrop(glow, edge);

    parts.update(t, window.scrollY / vh * 0.55, 1 - smooth(gone * 1.5), set !== wide || inEnd > 0.5);
    stage.camera.position.set(stage.pointer.x * 0.35, stage.pointer.y * 0.25, 12);
    stage.camera.lookAt(0, 0, 0);
    first = false;
  });
  const tmp = new THREE.Color();
  // The first picture always opens the page, whichever arrives first.
  screens.forEach((s, i) => stage.load(image(s, 1200), (t) => { pictures[i] = t; if (i === 0) device.show(t); }));
  stage.scene.add(device.root, ring, parts.group);
  return () => stage.dispose();
}
