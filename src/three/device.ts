import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { smooth } from "./stage";

const W = 4.8, H = 3;

/** Same picture on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function rounded(w: number, h: number, r: number, into: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2;
  into.moveTo(x + r, y);
  into.lineTo(x + w - r, y); into.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  into.lineTo(x + w, y + h - r); into.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  into.lineTo(x + r, y + h); into.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  into.lineTo(x, y + r); into.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return into;
}

/** A rounded plate centred on z. With `hole`, a frame. UVs run 0 to 1 over the face. */
export function plate(w: number, h: number, r: number, depth: number, bevel = 0.012, hole?: [number, number, number]) {
  const shape = rounded(w - bevel * 2, h - bevel * 2, r) as THREE.Shape;
  if (hole) shape.holes.push(rounded(hole[0], hole[1], hole[2], new THREE.Path()));
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - bevel * 2), bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 });
  g.translate(0, 0, -depth / 2 + bevel);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function asTexture(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Copper traces fanning out of the middle, with light running along them. */
function boardMaterial(mask: string, trace: string, time: { value: number }, seed: number) {
  const w = 2048, h = 1280, rnd = seeded(seed);
  const [color, a] = canvas(w, h), [metal, m] = canvas(w, h), [flow, f] = canvas(w, h);
  a.fillStyle = mask; a.fillRect(0, 0, w, h);
  m.fillStyle = "#009000"; m.fillRect(0, 0, w, h); // green: roughness, blue: metalness
  f.fillStyle = "#000"; f.fillRect(0, 0, w, h);
  for (const c of [a, m, f]) { c.lineCap = "round"; c.lineJoin = "round"; }

  const via = (x: number, y: number, r: number) => {
    a.fillStyle = "#e9b657"; a.beginPath(); a.arc(x, y, r, 0, 7); a.fill();
    a.fillStyle = "#0a1512"; a.beginPath(); a.arc(x, y, r * 0.45, 0, 7); a.fill();
    m.fillStyle = "#0048ff"; m.beginPath(); m.arc(x, y, r, 0, 7); m.fill();
  };

  for (let bus = 0; bus < 34; bus++) {
    const side = bus % 4, lanes = 3 + Math.floor(rnd() * 5), gap = 13;
    const flat = side < 2, dir = side % 2 ? 1 : -1;
    const along = (rnd() - 0.5) * (flat ? 460 : 800);
    const out = flat ? 480 : 270, first = 60 + rnd() * 260, slant = (rnd() - 0.5) * 420, second = 120 + rnd() * 330;
    for (let i = 0; i < lanes; i++) {
      const o = along + i * gap, bend = first + (slant > 0 ? -i : i) * gap * 0.42;
      const pts = [[out, o], [out + bend, o], [out + bend + Math.abs(slant), o + slant], [out + bend + Math.abs(slant) + second - i * 9, o + slant]]
        .map(([u, v]) => (flat ? [w / 2 + dir * u, h / 2 + v] : [w / 2 + v, h / 2 + dir * u]));
      a.strokeStyle = trace; a.lineWidth = 5;
      a.beginPath(); pts.forEach(([x, y], k) => (k ? a.lineTo(x, y) : a.moveTo(x, y))); a.stroke();
      const phase = Math.floor(rnd() * 255), lit = rnd() > 0.45;
      if (lit) {
        const total = bend + Math.abs(slant) * 1.41 + second;
        let run = 0;
        for (let k = 1; k < 4; k++) {
          const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 14));
          for (let s = 0; s < n; s++) {
            f.strokeStyle = `rgb(${Math.round(Math.min(1, (run + (len * s) / n) / total) * 255)},255,${phase})`;
            f.lineWidth = 5;
            f.beginPath(); f.moveTo(x0 + ((x1 - x0) * s) / n, y0 + ((y1 - y0) * s) / n);
            f.lineTo(x0 + ((x1 - x0) * (s + 1)) / n, y0 + ((y1 - y0) * (s + 1)) / n); f.stroke();
          }
          run += len;
        }
      }
      via(pts[3][0], pts[3][1], 9);
    }
  }
  for (const [x, y] of [[70, 70], [w - 70, 70], [70, h - 70], [w - 70, h - 70]]) via(x, y, 34);
  a.strokeStyle = "#dfeee6"; a.lineWidth = 3; a.font = "600 26px monospace"; a.fillStyle = "#dfeee6";
  for (let i = 0; i < 26; i++) {
    const x = 110 + rnd() * (w - 300), y = 90 + rnd() * (h - 180);
    a.strokeRect(x, y, 34 + rnd() * 60, 22 + rnd() * 34);
    a.fillText("RCUD"[i % 4] + (i + 11), x, y - 8);
  }

  const mat = new THREE.MeshPhysicalMaterial({
    map: asTexture(color), roughnessMap: asTexture(metal, false), metalnessMap: asTexture(metal, false),
    metalness: 1, roughness: 0.8, clearcoat: 0.7, clearcoatRoughness: 0.25,
  });
  const flowMap = asTexture(flow, false);
  flowMap.minFilter = THREE.LinearFilter;
  mat.onBeforeCompile = (s) => {
    s.uniforms.flowMap = { value: flowMap };
    s.uniforms.time = time;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D flowMap; uniform float time;")
      .replace("#include <emissivemap_fragment>", `vec4 fl = texture2D(flowMap, vMapUv);
        float head = fract(time * .22 + fl.b) * 1.5 - .25;
        float pulse = exp(-pow((fl.r - head) * 9., 2.)) * smoothstep(.6, .95, fl.g);
        totalEmissiveRadiance += vec3(1., .62, .18) * (pulse * 5. + smoothstep(.6, .95, fl.g) * .05);`);
  };
  return mat;
}

const black = () => new THREE.MeshStandardMaterial({ color: 0x15191a, roughness: 0.42, metalness: 0.1 });
const gold = () => new THREE.MeshStandardMaterial({ color: 0xffc766, roughness: 0.25, metalness: 1 });
const steel = () => new THREE.MeshStandardMaterial({ color: 0xd5dcda, roughness: 0.28, metalness: 1 });

function add(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function copies(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, at: [number, number, number, number?][]) {
  const mesh = new THREE.InstancedMesh(g, m, at.length), o = new THREE.Object3D();
  at.forEach(([x, y, z, r = 0], i) => { o.position.set(x, y, z); o.rotation.z = r; o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
}

function chipFace(title: string, sub: string, dark = false) {
  const [c, x] = canvas(512, 512);
  const g = x.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, dark ? "#1c2223" : "#e8edeb"); g.addColorStop(1, dark ? "#121617" : "#aebab6");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.fillStyle = dark ? "#c9d6d1" : "#16211e";
  x.textAlign = "center";
  x.font = "800 74px Arial"; x.fillText(title, 256, 262);
  x.font = "500 32px Arial"; x.fillText(sub, 256, 318);
  x.beginPath(); x.arc(64, 64, 14, 0, 7); x.fill();
  return asTexture(c);
}

function reportPages() {
  const page = (draw: (x: CanvasRenderingContext2D) => void) => {
    const [c, x] = canvas(1024, 643);
    x.fillStyle = "#ded8c8"; x.fillRect(0, 0, 1024, 643);
    draw(x);
    return asTexture(c);
  };
  const title = (x: CanvasRenderingContext2D, text: string) => { x.fillStyle = "#10231f"; x.font = "800 62px Arial"; x.fillText(text, 90, 120); };
  const lines = (x: CanvasRenderingContext2D, left: number, top: number, width: number, n: number) => {
    x.fillStyle = "#93a199";
    for (let i = 0; i < n; i++) x.fillRect(left, top + i * 34, i % 4 === 3 ? width * 0.6 : width, 9);
  };
  return [
    page((x) => {
      x.fillStyle = "#ff7a2b"; x.fillRect(0, 0, 1024, 643);
      x.fillStyle = "#1c0a02"; x.font = "800 118px Arial"; x.fillText("Project", 90, 300); x.fillText("report", 90, 415);
      x.font = "600 34px Arial"; x.fillText("KRM NEXORA", 90, 560);
    }),
    page((x) => { title(x, "Abstract"); lines(x, 90, 190, 840, 11); }),
    page((x) => {
      title(x, "Block diagram");
      const box = (l: number, t: number, name: string, color: string) => {
        x.fillStyle = color; x.fillRect(l, t, 230, 120);
        x.fillStyle = "#fff"; x.font = "700 32px Arial"; x.textAlign = "center"; x.fillText(name, l + 115, t + 71); x.textAlign = "left";
      };
      x.strokeStyle = "#10231f"; x.lineWidth = 7;
      x.beginPath(); x.moveTo(320, 280); x.lineTo(400, 280); x.moveTo(630, 280); x.lineTo(710, 280); x.moveTo(515, 340); x.lineTo(515, 450); x.stroke();
      box(90, 220, "Sensors", "#14806a"); box(400, 220, "Controller", "#1c49c9"); box(710, 220, "Dashboard", "#14806a"); box(400, 450, "Database", "#8a4b16");
    }),
    page((x) => {
      title(x, "Results");
      [150, 230, 200, 300, 350].forEach((h, i) => { x.fillStyle = i === 4 ? "#ff7a2b" : "#14806a"; x.fillRect(100 + i * 96, 560 - h, 66, h); });
      x.fillStyle = "#10231f"; x.fillRect(90, 560, 490, 6);
      lines(x, 640, 220, 300, 10);
    }),
    page((x) => { title(x, "Conclusion"); lines(x, 90, 190, 840, 6); lines(x, 90, 440, 840, 4); }),
  ];
}

function makeScreen() {
  const [c, x] = canvas(16, 10);
  x.fillStyle = "#0b2a26"; x.fillRect(0, 0, 16, 10);
  const blank = asTexture(c);
  const mat = new THREE.ShaderMaterial({
    uniforms: { a: { value: blank }, b: { value: blank }, k: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform sampler2D a,b; uniform float k; varying vec2 v;
      void main(){ float e=smoothstep(0.,.12,k*1.24-.12-(v.x*.7+v.y*.3)+.06);
        vec3 c=mix(texture2D(a,v).rgb,texture2D(b,v).rgb,e); c+=vec3(1.,.7,.3)*e*(1.-e)*1.6;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return mat;
}

export interface Device {
  root: THREE.Group;
  /** Show a picture on the screen, wiping over the current one. */
  show(t: THREE.Texture): void;
  update(state: { time: number; dt: number; explode: number; arrive: number[]; focus: number }): void;
}

/** Order the layers go in, which is also the order of the project stages. */
export const layer = { shell: 0, board: 1, chip: 2, display: 3, report: 4, glass: 5 } as const;

const seat = [-0.05, -0.06, 0.03, 0.12, -0.13, 0.165]; // z when closed
const lift = [-2.5, -0.5, 0.55, 1.5, -1.5, 2.45]; // z when open

export function buildDevice(): Device {
  const root = new THREE.Group();
  const layers = seat.map(() => { const g = new THREE.Group(); root.add(g); return g; });
  const [shell, board, chip, display, report, glass] = layers;
  const time = { value: 0 }, rnd = seeded(77);

  // Shell: tray, batteries, side buttons and ports
  const alloy = new THREE.MeshPhysicalMaterial({ color: 0xff7a2b, metalness: 0.75, roughness: 0.34, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  add(shell, plate(W, H, 0.26, 0.38, 0.05, [W - 0.26, H - 0.26, 0.16]), alloy, 0, 0, 0.02);
  add(shell, plate(W - 0.08, H - 0.08, 0.24, 0.06, 0.02), alloy, 0, 0, -0.15);
  const cell = new THREE.MeshStandardMaterial({ color: 0x20302c, roughness: 0.5, metalness: 0.3 });
  for (const x of [-1.12, 1.12]) {
    add(shell, new RoundedBoxGeometry(2.05, 2.3, 0.1, 3, 0.04), cell, x, 0, -0.07);
    add(shell, plate(1.5, 0.32, 0.05, 0.01, 0.002), new THREE.MeshStandardMaterial({ color: 0xffc338, roughness: 0.5 }), x, 0.72, -0.015);
  }
  for (const y of [0.75, 0.35]) add(shell, new RoundedBoxGeometry(0.06, 0.3, 0.1, 3, 0.02), steel(), -W / 2 - 0.01, y, 0.02);

  // Main board with real parts on it
  add(board, plate(W - 0.36, H - 0.36, 0.14, 0.05), boardMaterial("#0a5a45", "#1f8f6c", time, 11));
  const busy: [number, number, number, number][] = [];
  const place = (w: number, h: number) => {
    for (let i = 0; i < 60; i++) {
      const x = (rnd() - 0.5) * (W - 0.8 - w), y = (rnd() - 0.5) * (H - 0.7 - h);
      if (busy.every(([a, b, c, d]) => Math.abs(a - x) > (c + w) / 2 + 0.05 || Math.abs(b - y) > (d + h) / 2 + 0.05)) { busy.push([x, y, w, h]); return [x, y]; }
    }
    return null;
  };
  busy.push([0, 0, 1, 1]);
  add(board, new RoundedBoxGeometry(0.92, 0.92, 0.09, 2, 0.02), [black(), black(), black(), black(), new THREE.MeshStandardMaterial({ map: chipFace("KRM", "NX-32", true), roughness: 0.5 }), black()] as unknown as THREE.Material, 0, 0, 0.07);
  const legs: [number, number, number, number?][] = [];
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const o = -0.39 + i * 0.06; legs.push([s * 0.5, o, 0.035], [o, s * 0.5, 0.035, Math.PI / 2]); }
  copies(board, new THREE.BoxGeometry(0.1, 0.025, 0.02), steel(), legs);
  for (let i = 0; i < 7; i++) {
    const w = 0.28 + rnd() * 0.35, h = 0.24 + rnd() * 0.2, at = place(w, h);
    if (at) add(board, new RoundedBoxGeometry(w, h, 0.08, 2, 0.015), black(), at[0], at[1], 0.065);
  }
  for (let i = 0; i < 7; i++) {
    const at = place(0.24, 0.24);
    if (!at) continue;
    const can = add(board, new THREE.CylinderGeometry(0.11, 0.11, 0.22, 28), steel(), at[0], at[1], 0.135);
    can.rotation.x = Math.PI / 2;
    const cap = add(board, new THREE.CylinderGeometry(0.112, 0.112, 0.07, 28), new THREE.MeshStandardMaterial({ color: 0x2456d8, roughness: 0.4 }), at[0], at[1], 0.075);
    cap.rotation.x = Math.PI / 2;
  }
  const small: [number, number, number, number?][] = [], brown: typeof small = [];
  for (let i = 0; i < 110; i++) { const at = place(0.1, 0.06); if (at) (i % 3 ? small : brown).push([at[0], at[1], 0.045]); }
  copies(board, new THREE.BoxGeometry(0.1, 0.05, 0.035), black(), small);
  copies(board, new THREE.BoxGeometry(0.1, 0.055, 0.045), new THREE.MeshStandardMaterial({ color: 0xc58a4c, roughness: 0.5 }), brown);
  const pins: typeof small = [];
  for (let i = 0; i < 30; i++) pins.push([-1.45 + i * 0.1, 1.2, 0.1], [-1.45 + i * 0.1, -1.2, 0.1]);
  copies(board, new THREE.BoxGeometry(0.035, 0.035, 0.2), gold(), pins);
  for (const y of [1.2, -1.2]) add(board, new RoundedBoxGeometry(3.06, 0.1, 0.08, 2, 0.01), black(), 0, y, 0.06);
  for (const y of [-0.5, 0.5]) add(board, new RoundedBoxGeometry(0.34, 0.4, 0.16, 3, 0.05), steel(), -2.08, y, 0.1);

  // Processor module
  add(chip, plate(3.3, 2.05, 0.1, 0.06), boardMaterial("#10201d", "#3a5a50", time, 29));
  add(chip, new RoundedBoxGeometry(1.36, 1.36, 0.04, 2, 0.02), gold(), 0, 0, 0.045);
  const lid = steel();
  add(chip, new RoundedBoxGeometry(1.14, 1.14, 0.1, 4, 0.04), [lid, lid, lid, lid, new THREE.MeshStandardMaterial({ map: chipFace("NEXORA", "neural core"), metalness: 0.7, roughness: 0.32 }), lid] as unknown as THREE.Material, 0, 0, 0.11);
  const halo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.55, 0.12) });
  add(chip, plate(1.5, 1.5, 0.12, 0.012, 0.002, [1.45, 1.45, 0.1]), halo, 0, 0, 0.04).castShadow = false;
  for (const x of [-1.22, 1.22]) for (const y of [-0.55, 0, 0.55]) add(chip, new RoundedBoxGeometry(0.5, 0.38, 0.07, 2, 0.015), black(), x, y, 0.065);
  const under: typeof small = [];
  for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) under.push([-0.6 + x * 0.08, -0.6 + y * 0.08, -0.06]);
  copies(chip, new THREE.BoxGeometry(0.03, 0.03, 0.08), gold(), under);

  // Display
  const screen = makeScreen();
  add(display, plate(W - 0.3, H - 0.3, 0.14, 0.05), new THREE.MeshStandardMaterial({ color: 0x0b0f0e, roughness: 0.4, metalness: 0.6 }));
  const face = new THREE.ShapeGeometry(rounded(W - 0.4, H - 0.4, 0.1) as THREE.Shape, 14);
  const p = face.attributes.position;
  for (let i = 0; i < p.count; i++) face.attributes.uv.setXY(i, p.getX(i) / (W - 0.4) + 0.5, p.getY(i) / (H - 0.4) + 0.5);
  add(display, face, screen, 0, 0, 0.028).castShadow = false;
  add(display, new THREE.BoxGeometry(0.7, 0.5, 0.01), new THREE.MeshStandardMaterial({ color: 0xc07a2a, metalness: 0.6, roughness: 0.4 }), 1.2, -H / 2 + 0.45, -0.035);

  // Printed report: five sheets on a ring binding, which turn while it is being shown
  const PW = 3.9, PH = 2.45, COLS = 22, GAP = 0.013;
  const sheets = reportPages().map((map) => {
    const g = new THREE.PlaneGeometry(PW, PH, COLS, 1), o = new THREE.Group();
    add(o, g, new THREE.MeshStandardMaterial({ map, roughness: 0.75 }));
    add(o, g, new THREE.MeshStandardMaterial({ color: 0xc9c1ae, roughness: 0.9, side: THREE.BackSide }));
    o.position.x = -PW / 2;
    o.children.forEach((m) => { m.frustumCulled = false; }); // the sheet moves outside its first bounds
    report.add(o);
    return { o, g };
  });
  add(report, plate(PW, PH, 0.03, 0.02, 0.004), new THREE.MeshStandardMaterial({ color: 0xff7a2b, roughness: 0.6 }), 0, 0, -0.045);
  /** Lays a sheet at `turn` (0 flat on top, 1 folded right round to the back), curling on the way. */
  const lay = ({ g }: { g: THREE.PlaneGeometry }, turn: number) => {
    const p = g.attributes.position, seg = PW / COLS, curl = Math.sin(turn * Math.PI * 2) * -1.1;
    let x = 0, z = 0;
    for (let c = 0; c <= COLS; c++) {
      for (const row of [0, 1]) { const k = row * (COLS + 1) + c; p.setX(k, x); p.setZ(k, z); }
      const angle = turn * Math.PI * 2 + curl * (c / COLS);
      x += Math.cos(angle) * seg; z += Math.sin(angle) * seg;
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  sheets.forEach((s, i) => { lay(s, 0); s.o.position.z = 0.03 - i * GAP; });
  let page = 0, resting = -1, before = 0, turned = 0;
  const rings: typeof small = [];
  for (let i = 0; i < 18; i++) rings.push([-1.93, -1.1 + i * 0.13, 0]);
  const coil = new THREE.TorusGeometry(0.055, 0.011, 8, 18); coil.rotateX(Math.PI / 2);
  copies(report, coil, steel(), rings);

  // Glass front
  add(glass, plate(W - 0.1, H - 0.1, 0.22, 0.03, 0.008, [W - 0.42, H - 0.42, 0.09]), new THREE.MeshPhysicalMaterial({ color: 0x050908, roughness: 0.12, clearcoat: 1 }));
  const pane = add(glass, plate(W - 0.42, H - 0.42, 0.09, 0.02, 0.004), new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 0.05, roughness: 0.03, metalness: 0, clearcoat: 0.6, depthWrite: false }));
  pane.castShadow = false;

  const queue: THREE.Texture[] = [];
  let wiping = false;
  const slide = seat.map(() => 0);
  const toRoot = new THREE.Quaternion(), facing = new THREE.Quaternion(), held = new THREE.Vector3(), tiltUp = new THREE.Euler(-0.42, 0.12, 0.04);

  return {
    root,
    show(t) { queue.push(t); },
    update({ time: now, dt, explode, arrive, focus }) {
      time.value = now;
      halo.color.setRGB(1, 0.55, 0.12).multiplyScalar(1.6 + Math.sin(now * 2.4) * 0.6);
      const flat = 0.32 + 0.68 * smooth(explode * 3);
      layers.forEach((g, i) => {
        const a = smooth(arrive[i]), away = 1 - a, side = i % 2 ? 1 : -1;
        slide[i] = THREE.MathUtils.damp(slide[i], focus === i ? 1 : 0, i === layer.report ? 4 : 7, dt);
        g.visible = a > 0.01;
        if (i === layer.report) {
          // Goes in and out like a drawer, through the gap between the shell and the board.
          const drawer = Math.max(away * 4.6, smooth(slide[i] * 2) * 3);
          const level = THREE.MathUtils.lerp(seat[i], lift[i], explode), gap = THREE.MathUtils.lerp(seat[layer.board], lift[layer.board], explode) - 0.2;
          g.position.set(0, -drawer, THREE.MathUtils.lerp(level, Math.max(level, gap), smooth(drawer)));
          g.rotation.set(0, 0, 0);
          g.scale.setScalar(Math.max(0.001, Math.min(1, a * 3)));
          return;
        }
        g.position.set(away * side * 3.2 + slide[i] * 0.45, away * 1.2 - slide[i] * 0.45, THREE.MathUtils.lerp(seat[i], lift[i], explode) + away * 2.6);
        g.rotation.set(away * 0.9, away * side * 0.8, 0);
        const s = Math.max(0.001, Math.min(1, a * 1.6));
        g.scale.set(s, s, s * (i === 1 || i === 2 ? flat : 1));
      });

      // The report comes out in front of the stack, turns to face the viewer and leafs through
      const out = smooth(slide[layer.report] * 2 - 1);
      if (out > 0.001) {
        toRoot.copy(root.quaternion).invert();
        report.position.lerp(held.set(0.62, -0.85, 3.7).applyQuaternion(toRoot), out);
        report.quaternion.slerp(facing.setFromEuler(tiltUp).premultiply(toRoot), out);
        report.scale.multiplyScalar(1 - out * 0.22);
      }
      if (out > 0.75) page += (now - before) / 1.9;
      else if (out < 0.02) page = 0;
      else if (page % 1 > 0.45) page = Math.max(Math.floor(page), page - dt * 3); // lay a half-turned page flat before it goes back in
      before = now;
      const top = Math.floor(page), part = smooth((page - top - 0.45) / 0.55);
      if (part > 0 || turned > 0 || resting !== top) {
        sheets.forEach((sheet, i) => {
          const place = (((i - top) % sheets.length) + sheets.length) % sheets.length;
          sheet.o.position.z = 0.03 - (place === 0 ? part * sheets.length : place - part) * GAP - (place === 0 && part > 0.5 ? 0.03 * Math.sin(part * Math.PI) : 0);
          if (place === 0 || resting !== top) lay(sheet, place === 0 ? part : 0);
        });
        resting = top;
        turned = part;
      }
      const u = screen.uniforms;
      if (!wiping && queue.length) {
        const next = queue[0], img = next.image as HTMLImageElement | undefined;
        if (img?.width) { queue.shift(); u.b.value = next; u.k.value = 0; wiping = true; }
      }
      if (wiping) {
        u.k.value = Math.min(1, u.k.value + dt / 1.1);
        if (u.k.value >= 1) { u.a.value = u.b.value; u.k.value = 0; wiping = false; }
      }
    },
  };
}

/** Loose components drifting around the scene. */
export function buildParts(count: number) {
  const group = new THREE.Group(), rnd = seeded(5);
  const lead = steel(), dark = black(), brass = gold();
  const bands = [0xff5a3c, 0xffc338, 0x2456d8, 0x14806a].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }));
  const body = new THREE.MeshStandardMaterial({ color: 0xe8cf9f, roughness: 0.55 });
  const bulbs = [0xff4a2b, 0xffb21f, 0x2dffa6].map((c) => new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 1.1, roughness: 0.15, clearcoat: 1 }));
  const g = {
    wire: new THREE.CylinderGeometry(0.018, 0.018, 1, 8), cap: new THREE.CapsuleGeometry(0.13, 0.34, 8, 20), band: new THREE.CylinderGeometry(0.136, 0.136, 0.045, 24),
    tube: new THREE.CylinderGeometry(0.16, 0.16, 0.26, 28), dome: new THREE.SphereGeometry(0.16, 28, 14, 0, 7, 0, Math.PI / 2), rim: new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28),
    chip: new RoundedBoxGeometry(0.62, 0.36, 0.12, 2, 0.02), leg: new THREE.BoxGeometry(0.04, 0.12, 0.1), nut: new THREE.TorusGeometry(0.17, 0.075, 6, 6),
  };
  const make = [
    () => { const o = new THREE.Group(); add(o, g.wire, lead); add(o, g.cap, body); bands.forEach((b, i) => add(o, g.band, b, 0, -0.15 + i * 0.1)); return o; },
    () => { const o = new THREE.Group(), m = bulbs[Math.floor(rnd() * 3)]; add(o, g.tube, m); add(o, g.dome, m, 0, 0.13); add(o, g.rim, m, 0, -0.14); for (const x of [-0.06, 0.06]) add(o, g.wire, lead, x, -0.62); return o; },
    () => { const o = new THREE.Group(); add(o, g.chip, dark); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(o, g.leg, lead, -0.22 + i * 0.11, s * 0.22, -0.03); return o; },
    () => { const o = new THREE.Group(); add(o, g.nut, brass); return o; },
  ];
  const list = Array.from({ length: count }, (_, i) => {
    const o = make[i % 4](), x = -0.6 + rnd() * 7.4;
    const home = new THREE.Vector3(x, rnd() * 14 - 7, x > 5 ? -2 + rnd() * 4 : -5.5 + rnd() * 3.5);
    o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    o.scale.setScalar(0.5 + rnd() * 0.55);
    o.traverse((m) => { m.castShadow = false; });
    group.add(o);
    return { o, home, size: o.scale.x, spin: 0.1 + rnd() * 0.3, phase: rnd() * 6 };
  });
  return {
    group,
    /**
     * `travel` moves the parts past the camera as the page scrolls. `amount` scales them away.
     * With `centred` they use the whole width but stay above the text at the bottom.
     */
    update(t: number, travel: number, amount = 1, centred = false) {
      group.visible = amount > 0.01;
      for (const { o, home, size, spin, phase } of list) {
        const y = home.y + travel * (0.8 + (home.z + 5) * 0.16) + Math.sin(t * 0.5 + phase) * 0.18;
        o.position.set(centred ? home.x - 3 : home.x, ((((y + 7) % 14) + 14) % 14) - 7, home.z);
        o.scale.setScalar(Math.max(0.001, size * amount * (centred ? smooth(o.position.y + 0.6) : 1)));
        o.rotation.x = phase + t * spin + travel * 0.4;
        o.rotation.y = phase * 2 + t * spin * 0.7;
      }
    },
  };
}
