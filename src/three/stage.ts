import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Pointer position from -1 to 1, already smoothed. */
  pointer: THREE.Vector2;
  calm: boolean;
  setBackdrop(glow: THREE.Color, edge: THREE.Color): void;
  /** Fetches and unpacks a picture in the background, then hands it over ready to draw. */
  load(url: string, give: (t: THREE.Texture) => void): void;
  dispose(): void;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
export const lerp = THREE.MathUtils.lerp;
export const damp = THREE.MathUtils.damp;

/** Softboxes in a dark room. The metal parts get their highlights from this. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x0a1513);
  const box = (x: number, y: number, z: number, w: number, h: number, color: number, power: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  box(0, 9, 3, 11, 5, 0xffffff, 7);
  box(-9, 2, 4, 3, 9, 0xffd9a0, 6);
  box(9, 1, 2, 2.5, 10, 0x9fffe0, 5);
  box(3, -3, 10, 9, 1.2, 0xffffff, 3);
  box(0, 2, -10, 14, 3, 0xff9a4a, 3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  room.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
  return map;
}

/**
 * Sets up a canvas that fills `host` and renders only while it is on screen.
 * `frame` returns false when nothing needs drawing. Throws if WebGL is missing.
 */
export function createStage(host: HTMLElement, frame: (t: number, dt: number) => boolean | void): Stage {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  host.appendChild(canvas);

  const small = window.matchMedia("(max-width: 820px)").matches;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Cap the pixel count, so big screens with weak graphics chips stay smooth.
  const budget = Math.sqrt(1.15e6 / Math.max(1, host.clientWidth * host.clientHeight));
  let ratio = Math.min(window.devicePixelRatio, small ? 1.75 : 1.5, Math.max(0.8, small ? 1.75 : budget));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.z = 12;

  const key = new THREE.DirectionalLight(0xfff1dc, 1.9);
  key.position.set(-4, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 1536);
  key.shadow.camera.left = key.shadow.camera.bottom = -6;
  key.shadow.camera.right = key.shadow.camera.top = 6;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  const warm = new THREE.PointLight(0xff8a3c, 26, 30);
  warm.position.set(6, -3, -3);
  const cool = new THREE.PointLight(0x35ffc0, 24, 30);
  cool.position.set(-6, 3, -4);
  scene.add(key, warm, cool);

  const uniforms = { glow: { value: new THREE.Color(0x14514a) }, edge: { value: new THREE.Color(0x04100e) }, aspect: { value: 1 } };
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }",
      fragmentShader: `uniform vec3 glow, edge; uniform float aspect; varying vec2 v;
        float n(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        void main(){ vec2 p=(v-vec2(.62,.54))*vec2(aspect,1.); float d=smoothstep(0.,1.05,length(p));
          gl_FragColor=vec4(mix(glow,edge,d)+(n(gl_FragCoord.xy)-.5)*.006,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  let composer: EffectComposer | null = null;
  if (!small) {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.4, 1.15));
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer?.setPixelRatio(ratio);
    composer?.setSize(w, h);
    camera.aspect = uniforms.aspect.value = w / h;
    camera.updateProjectionMatrix();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  const aim = new THREE.Vector2(), pointer = new THREE.Vector2();
  const move = (e: PointerEvent) => {
    if (e.pointerType === "mouse") aim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  };
  if (!calm) window.addEventListener("pointermove", move, { passive: true });

  let onScreen = true;
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
  seen.observe(host);

  const incoming: { t: THREE.Texture; give: (t: THREE.Texture) => void }[] = [], loaded: THREE.Texture[] = [];
  let wait = 0, closed = false;
  let id = 0, last = performance.now(), time = 0, slow = 0, ready = false;
  let prepared: "no" | "busy" | "yes" = "no";
  const tick = (now: number) => {
    id = requestAnimationFrame(tick);
    const raw = (now - last) / 1000;
    last = now;
    if (!onScreen) return;
    const dt = Math.min(raw, 0.05);
    if (!calm) time += dt;
    pointer.x = damp(pointer.x, aim.x, 4, dt);
    pointer.y = damp(pointer.y, aim.y, 4, dt);
    if (frame(time, calm ? 1 : dt) === false) return;
    if (prepared !== "yes") {
      // Compile the materials off the main thread first, so the page stays responsive.
      if (prepared === "no") {
        prepared = "busy";
        if (composer) renderer.setRenderTarget(composer.readBuffer);
        const done = () => {
          // Draw everything once, hidden or not, while the canvas is still faded out.
          const hidden: THREE.Object3D[] = [], culled: THREE.Object3D[] = [];
          scene.traverse((o) => {
            if (!o.visible) { hidden.push(o); o.visible = true; }
            if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; }
          });
          if (composer) composer.render(); else renderer.render(scene, camera);
          hidden.forEach((o) => { o.visible = false; });
          culled.forEach((o) => { o.frustumCulled = true; });
          prepared = "yes";
        };
        renderer.compileAsync(scene, camera).then(done, done);
        renderer.setRenderTarget(null);
      }
      return;
    }
    // At most one new picture goes to the graphics chip every few frames.
    if (incoming.length && ++wait > 3) {
      wait = 0;
      const { t, give } = incoming.shift()!;
      renderer.initTexture(t);
      give(t);
    }
    if (composer) composer.render(); else renderer.render(scene, camera);
    if (!ready) { ready = true; host.dataset.ready = "true"; }
    // Drop the resolution a step when a machine cannot keep up.
    slow = raw > 0.03 && raw < 0.3 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45 && ratio > 0.8) { ratio = Math.max(0.75, ratio - 0.25); slow = 0; resize(); }
  };
  id = requestAnimationFrame(tick);

  return {
    scene, camera, pointer, calm,
    setBackdrop(glow, edge) { uniforms.glow.value.copy(glow); uniforms.edge.value.copy(edge); },
    load(url, give) {
      fetch(url)
        .then((r) => r.blob())
        .then((b) => createImageBitmap(b, { imageOrientation: "flipY" }))
        .then((image) => {
          if (closed) return image.close();
          const t = new THREE.Texture(image as unknown as HTMLImageElement);
          t.flipY = false;
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          t.needsUpdate = true;
          loaded.push(t);
          incoming.push({ t, give });
        })
        .catch(() => undefined);
    },
    dispose() {
      closed = true;
      loaded.forEach((t) => t.dispose());
      cancelAnimationFrame(id);
      sizes.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", move);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as THREE.Material[]) {
          for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
          m.dispose();
        }
      });
      scene.environment?.dispose();
      composer?.dispose();
      renderer.dispose();
      canvas.remove();
      delete host.dataset.ready;
    },
  };
}
