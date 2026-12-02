// Scroll-driven particle scene. One draw call: every shape lives in GPU attributes and the vertex
// shader blends between two of them. Text shapes are sampled from real lettering; architecture
// shapes are service graphs whose edge particles flow from one node to the next.
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  ShaderMaterial, Points, AdditiveBlending, NormalBlending, Group, Vector2, Vector3, Color,
} from 'three';
import { archs, type Arch } from '../data/archs';

type Pose = { x: number; y: number; rx: number; ry: number; rz: number; spin: number; scale: number; op: number; text?: boolean; screen?: boolean };

// Scene order matches the [data-scene] elements: name, 3 architectures, skills word, galaxy, hello.
export const SCENE_NAMES = ['name', 'dexter-health', 'spike', 'spiky.ai', 'skills', 'projects', 'hello'];
const ORG_VARS = [null, '--dexter', '--spike', '--spiky', null, null, null];

const ARCH_WIDE: Pose = { x: 3.15, y: -0.15, rx: 0.06, ry: 0.18, rz: 0, spin: 0, scale: 0.7, op: 1 };
const WIDE: Pose[] = [
  { x: 0, y: 0, rx: 0, ry: 0, rz: 0, spin: 0, scale: 1, op: 1, text: true },
  ARCH_WIDE, ARCH_WIDE, ARCH_WIDE,
  { x: 0, y: 0, rx: 0, ry: 0, rz: 0, spin: 0, scale: 1, op: 1, screen: true },
  { x: -3.2, y: 0, rx: 1.05, ry: 0, rz: 0.25, spin: 0, scale: 1.05, op: 1 },
  { x: 0, y: 0, rx: 0, ry: 0, rz: 0, spin: 0, scale: 1, op: 1, text: true },
];
const ARCH_NARROW: Pose = { x: 0, y: 1.95, rx: 0.05, ry: 0.15, rz: 0, spin: 0, scale: 0.4, op: 0.95 };
const NARROW: Pose[] = [WIDE[0], ARCH_NARROW, ARCH_NARROW, ARCH_NARROW, { ...WIDE[4], op: 0.4 }, { ...WIDE[5], x: 0, y: 0.8, scale: 0.55, op: 0.32 }, WIDE[6]];

const vert = /* glsl */ `
uniform float uTime, uMix, uA, uB, uSize, uIntro, uAspect, uDynMix, uOrgAmt, uText, uLight;
uniform vec2 uMouse;
uniform vec3 uOrg, uBase, uP1, uP2, uP3, uP4;
attribute vec3 aText, aHello, aGalaxy, aDynA, aDynB, aRand;
attribute vec4 aA0, aB0, aA1, aB1, aA2, aB2;
attribute vec2 aST;
varying vec3 vColor;
varying float vAlpha;

vec3 arch(vec4 a, vec4 b) {
  if (a.w < 0.5) return a.xyz + aRand * 0.012 * sin(uTime * 2.0 + aST.x * 50.0);
  float t = fract(aST.x * 13.7 + uTime * b.w);
  return mix(a.xyz, b.xyz, t) + aRand * 0.016;
}

vec3 shape(float id) {
  if (id < 0.5) return aText;
  if (id < 1.5) return arch(aA0, aB0);
  if (id < 2.5) return arch(aA1, aB1);
  if (id < 3.5) return arch(aA2, aB2);
  if (id < 4.5) {
    float m = smoothstep(0.0, 1.0, clamp(uDynMix * 1.5 - aST.x * 0.5, 0.0, 1.0));
    return mix(aDynA, aDynB, m);
  }
  if (id < 5.5) {
    float r = length(aGalaxy.xz);
    float a = atan(aGalaxy.z, aGalaxy.x) + uTime * 0.06 / (0.6 + r * 0.5);
    return vec3(cos(a) * r, aGalaxy.y, sin(a) * r);
  }
  return aHello;
}

void main() {
  float seed = aST.x;
  float m = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - seed * 0.6, 0.0, 1.0));
  vec3 p = mix(shape(uA), shape(uB), m);
  float intro = smoothstep(0.0, 1.0, clamp(uIntro * 1.7 - seed * 0.7, 0.0, 1.0));
  p = mix(aRand * vec3(9.0, 6.0, 5.0), p, intro);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;

  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uMouse;
  d.x *= uAspect;
  float dist = length(d);
  float push = smoothstep(0.24, 0.0, dist) * 0.11;
  vec2 dir = d / max(dist, 1e-4);
  dir.x /= uAspect;
  clip.xy += dir * push * clip.w;

  gl_Position = clip;
  float big = step(0.975, seed);
  // Text shapes (name, hello, skill words) get bigger, brighter, mostly single-colour particles.
  gl_PointSize = uSize * (0.6 + seed * 0.6 + big * (1.6 - uLight * 1.25)) * (1.0 + uText * 0.22) * (1.0 - uLight * 0.12) / -mv.z;

  vec3 c = uBase;
  float t = aST.y;
  if (t > 0.70) c = uP1;
  if (t > 0.80) c = uP2;
  if (t > 0.89) c = uP3;
  if (t > 0.97) c = uP4;
  c = mix(c, uBase, uText * 0.7);
  c = mix(c, uOrg, uOrgAmt * step(0.4, fract(seed * 3.1)));
  vColor = c;
  float boost = uLight > 0.5 ? 1.35 + uText * 0.15 : 1.0 + uText * 0.95;
  vAlpha = smoothstep(20.0, 5.0, -mv.z) * (0.6 + big * 0.4) * (0.3 + 0.7 * intro) * boost;
}`;

const frag = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
}`;

function prng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Fill A/B attribute arrays for one architecture: node particles sit in their node's shape,
// edge particles store both endpoints plus a speed and travel between them in the shader.
function buildArch(def: Arch, n: number, outA: Float32Array, outB: Float32Array, seedNum: number) {
  const r = prng(seedNum);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const byId = Object.fromEntries(def.nodes.map((nd) => [nd.id, nd]));
  const weights = def.nodes.map((nd) => nd.r * nd.r * (nd.kind === 'pods' ? 1.6 : nd.kind === 'ring' ? 1.3 : 1) + 0.01);
  const wSum = weights.reduce((a, b) => a + b, 0);
  const nodeShare = 0.48;

  for (let i = 0; i < n; i++) {
    const k = i * 4;
    if (r() < nodeShare) {
      // pick a node by weight
      let pick = r() * wSum, idx = 0;
      while (idx < weights.length - 1 && (pick -= weights[idx]) > 0) idx++;
      const nd = def.nodes[idx];
      const z0 = nd.z ?? 0;
      let x = 0, y = 0, z = 0;
      if (nd.kind === 'ring') {
        const a = r() * Math.PI * 2, tube = 0.06 + r() * 0.05, b = r() * Math.PI * 2;
        const R = nd.r + Math.cos(b) * tube;
        x = Math.cos(a) * R; y = Math.sin(a) * R; z = Math.sin(b) * tube;
        // tilt the ring so it reads as a bus seen at an angle
        const ty = y * Math.cos(0.9) - z * Math.sin(0.9), tz = y * Math.sin(0.9) + z * Math.cos(0.9);
        y = ty; z = tz;
      } else if (nd.kind === 'pods') {
        // a 3x3 cluster of small cubes
        const c = Math.floor(r() * 9), cx = (c % 3) - 1, cy = Math.floor(c / 3) - 1, s = nd.r * 0.46, h = s * 0.32;
        const face = Math.floor(r() * 3), u = (r() - 0.5) * 2 * h, v = (r() - 0.5) * 2 * h, sgn = r() < 0.5 ? -h : h;
        const [fx, fy, fz] = face === 0 ? [sgn, u, v] : face === 1 ? [u, sgn, v] : [u, v, sgn];
        x = cx * s + fx; y = cy * s + fy; z = fz;
      } else {
        // sphere: mostly shell, some core
        const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        const rad = nd.r * (r() < 0.8 ? 1 + gauss() * 0.05 : Math.cbrt(r()));
        x = s * Math.cos(a) * rad; y = u * rad; z = s * Math.sin(a) * rad;
      }
      outA[k] = nd.x + x; outA[k + 1] = nd.y + y; outA[k + 2] = z0 + z; outA[k + 3] = 0;
      outB[k] = 0; outB[k + 1] = 0; outB[k + 2] = 0; outB[k + 3] = 0;
    } else {
      const [fa, fb] = def.edges[Math.floor(r() * def.edges.length)];
      const a = byId[fa], b = byId[fb];
      const az = a.z ?? 0, bz = b.z ?? 0;
      const dx = b.x - a.x, dy = b.y - a.y, dz = bz - az, len = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / len, uy = dy / len, uz = dz / len;
      const ra = a.kind === 'pods' ? a.r * 0.75 : a.r, rb = b.kind === 'pods' ? b.r * 0.75 : b.r;
      outA[k] = a.x + ux * ra; outA[k + 1] = a.y + uy * ra; outA[k + 2] = az + uz * ra; outA[k + 3] = 1;
      outB[k] = b.x - ux * rb; outB[k + 1] = b.y - uy * rb; outB[k + 2] = bz - uz * rb; outB[k + 3] = (0.18 + r() * 0.16) / Math.max(0.6, len - ra - rb);
    }
  }
}

export function init(canvas: HTMLCanvasElement) {
  const narrowMq = matchMedia('(max-width: 820px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const count = narrowMq.matches ? 11000 : cores <= 4 ? 15000 : 22000;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  const CAM_Z = 9;
  camera.position.set(0, 0, CAM_Z);

  // ---------- Geometry ----------
  const n = count;
  const r = prng(11);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const text = new Float32Array(n * 3), hello = new Float32Array(n * 3), galaxy = new Float32Array(n * 3);
  const dynA = new Float32Array(n * 3), dynB = new Float32Array(n * 3), rand = new Float32Array(n * 3);
  const st = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const k = i * 3;
    st[i * 2] = r(); st[i * 2 + 1] = r();
    rand[k] = gauss(); rand[k + 1] = gauss(); rand[k + 2] = gauss();
    const arm = i % 3;
    const gr = Math.pow(r(), 0.75) * 4.2;
    const ga = arm * ((Math.PI * 2) / 3) + gr * 1.1 + gauss() * (0.35 - gr * 0.03);
    galaxy[k] = Math.cos(ga) * gr; galaxy[k + 1] = gauss() * 0.18 * (1.2 - gr / 4.2); galaxy[k + 2] = Math.sin(ga) * gr;
  }
  const archArrays = archs.map((a, i) => {
    const A = new Float32Array(n * 4), B = new Float32Array(n * 4);
    buildArch(a, n, A, B, 101 + i);
    return [A, B];
  });

  const geo = new BufferGeometry();
  const attr = (arr: Float32Array, size: number) => new BufferAttribute(arr, size);
  const textAttr = attr(text, 3), helloAttr = attr(hello, 3), dynAAttr = attr(dynA, 3), dynBAttr = attr(dynB, 3);
  geo.setAttribute('position', attr(galaxy, 3));
  geo.setAttribute('aText', textAttr);
  geo.setAttribute('aHello', helloAttr);
  geo.setAttribute('aGalaxy', attr(galaxy, 3));
  geo.setAttribute('aDynA', dynAAttr);
  geo.setAttribute('aDynB', dynBAttr);
  archArrays.forEach(([A, B], i) => { geo.setAttribute(`aA${i}`, attr(A, 4)); geo.setAttribute(`aB${i}`, attr(B, 4)); });
  geo.setAttribute('aRand', attr(rand, 3));
  geo.setAttribute('aST', attr(st, 2));

  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uMix: { value: 0 }, uA: { value: 0 }, uB: { value: 0 },
      uSize: { value: 24 }, uIntro: { value: reduce ? 1 : 0 }, uAspect: { value: 1 },
      uMouse: { value: new Vector2(9, 9) }, uOpacity: { value: 1 }, uDynMix: { value: 1 },
      uOrg: { value: new Color('#ff6b2c') }, uOrgAmt: { value: 0 }, uText: { value: 1 }, uLight: { value: 0 },
      uBase: { value: new Color() }, uP1: { value: new Color() }, uP2: { value: new Color() }, uP3: { value: new Color() }, uP4: { value: new Color() },
    },
    vertexShader: vert, fragmentShader: frag,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const u = material.uniforms;
  const points = new Points(geo, material);
  points.frustumCulled = false;
  const group = new Group();
  group.add(points);
  scene.add(group);

  // ---------- Node labels (HTML, projected from 3D every frame) ----------
  const labelLayer = document.createElement('div');
  labelLayer.className = 'node-labels';
  labelLayer.setAttribute('aria-hidden', 'true');
  document.body.append(labelLayer);
  const labels = archs.map((a) => a.nodes.filter((nd) => nd.label).map((nd) => {
    const el = document.createElement('span');
    el.textContent = nd.label!;
    labelLayer.append(el);
    return { el, nd, v: new Vector3() };
  }));

  // ---------- Sections and anchors ----------
  const sections = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  // Each section holds its shape from hs[i] to he[i] (tall sections hold for their whole height).
  let hs: number[] = [], he: number[] = [];
  const visH = () => 2 * CAM_Z * Math.tan((camera.fov * Math.PI) / 360);
  const upx = () => visH() / innerHeight;

  function measure() {
    hs = []; he = [];
    sections.forEach((s, i) => {
      const top = s.getBoundingClientRect().top + scrollY, h = s.offsetHeight, vh = innerHeight;
      const start = i === 0 ? 0 : top + Math.min(h, vh) * 0.5 - vh * 0.5;
      hs.push(start);
      he.push(Math.max(start, top + h - vh));
    });
  }

  // ---------- Text sampling ----------
  const tc = document.createElement('canvas');
  const tctx = tc.getContext('2d', { willReadFrequently: true })!;
  function setFont(cs: CSSStyleDeclaration, size?: number) {
    tctx.font = `${cs.fontWeight} ${size ? size + 'px' : cs.fontSize} ${cs.fontFamily}`;
    if ('fontStretch' in tctx) {
      const s = parseFloat(cs.fontStretch);
      (tctx as any).fontStretch = s >= 112 ? 'extra-expanded' : s >= 108 ? 'expanded' : 'normal';
    }
    if ('letterSpacing' in tctx) (tctx as any).letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
  }
  // Turn the filled pixels of the canvas into world positions.
  function fill(out: Float32Array, W: number, H: number, ox: number, oy: number, seedNum: number, dust = 0.1) {
    const rr = prng(seedNum);
    const data = tctx.getImageData(0, 0, W, H).data;
    const pts: number[] = [];
    const step = W * H > 400000 ? 2 : 1;
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 140) pts.push(x, y);
    if (!pts.length) return false;
    const vh = visH(), vw = vh * (innerWidth / innerHeight);
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      if (rr() < dust) {
        out[k] = (rr() - 0.5) * vw * 1.1; out[k + 1] = (rr() - 0.5) * vh * 1.1; out[k + 2] = -rr() * 4;
        continue;
      }
      const j = Math.floor(rr() * (pts.length / 2)) * 2;
      out[k] = ((ox + pts[j] + (rr() - 0.5) * step) / innerWidth - 0.5) * vw;
      out[k + 1] = -((oy + pts[j + 1] + (rr() - 0.5) * step) / innerHeight - 0.5) * vh;
      out[k + 2] = (rr() - 0.5) * 0.12;
    }
    return true;
  }
  // DOM text: each [data-w] word is drawn exactly where the browser laid it out.
  function sampleDom(el: HTMLElement | null, anchor: number, out: Float32Array, seedNum: number) {
    if (!el) return;
    const box = el.getBoundingClientRect();
    const W = Math.ceil(box.width), H = Math.ceil(box.height);
    if (!W || !H) return;
    tc.width = W; tc.height = H;
    tctx.fillStyle = '#fff';
    for (const w of el.querySelectorAll<HTMLElement>('[data-w]')) {
      setFont(getComputedStyle(w));
      const wb = w.getBoundingClientRect();
      const m = tctx.measureText(w.textContent || '');
      tctx.fillText(w.textContent || '', wb.left - box.left, wb.top - box.top + (wb.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }
    fill(out, W, H, box.left, box.top + scrollY - anchor, seedNum);
  }
  // A free word, fitted into a box given as fractions of the viewport.
  const fontProbe = document.querySelector<HTMLElement>('[data-ptext="name"] [data-w]');
  let dynFront: 'A' | 'B' = 'A', dynWord = '', dynSeed = 20;
  function sampleWord(word: string, out: Float32Array) {
    const narrow = narrowMq.matches;
    const bx = narrow ? [0.06, 0.94, 0.1, 0.25] : [0.53, 0.95, 0.3, 0.57];
    const W = Math.round(innerWidth * (bx[1] - bx[0])), H = Math.round(innerHeight * (bx[3] - bx[2]));
    tc.width = W; tc.height = H;
    const cs = getComputedStyle(fontProbe ?? document.body);
    setFont(cs, 100);
    const lines = word.length > 11 && word.includes(' ') ? word.split(' ') : [word];
    const widest = Math.max(...lines.map((l) => tctx.measureText(l).width));
    const size = Math.min((W / widest) * 100 * 0.98, (H / lines.length) * 0.82, narrow ? 90 : 190);
    setFont(cs, size);
    tctx.fillStyle = '#fff';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    const lh = size * 1.02;
    lines.forEach((l, i) => tctx.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * lh));
    tctx.textAlign = 'left'; tctx.textBaseline = 'alphabetic';
    fill(out, W, H, innerWidth * bx[0], innerHeight * bx[2], dynSeed++, 0.03);
  }
  let tweenStart = 0;
  function setWord(word: string, force = false) {
    if (!word || (word === dynWord && !force)) return;
    dynWord = word;
    // write into the hidden buffer, then tween towards it
    if (dynFront === 'A') { sampleWord(word, dynB); dynBAttr.needsUpdate = true; dynFront = 'B'; }
    else { sampleWord(word, dynA); dynAAttr.needsUpdate = true; dynFront = 'A'; }
    tweenStart = performance.now();
    if (reduce) requestAnimationFrame(frame);
  }
  addEventListener('particles:word', (e) => setWord((e as CustomEvent<string>).detail));

  const nameEl = document.querySelector<HTMLElement>('[data-ptext="name"]');
  const helloEl = document.querySelector<HTMLElement>('[data-ptext="hello"]');
  function resampleText() {
    measure();
    sampleDom(nameEl, hs[0], text, 3);
    sampleDom(helloEl, hs[hs.length - 1], hello, 5);
    textAttr.needsUpdate = true; helloAttr.needsUpdate = true;
    const w = dynWord || (window as any).__pword || 'PYTHON';
    dynWord = '';
    sampleWord(w, dynFront === 'A' ? dynA : dynB);
    dynAAttr.needsUpdate = true; dynBAttr.needsUpdate = true;
    dynWord = w;
  }

  // ---------- Sizing ----------
  let lastW = 0;
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    u.uAspect.value = w / h;
    u.uSize.value = (narrowMq.matches ? 20 : 24) * renderer.getPixelRatio() * Math.max(0.75, Math.min(1.3, h / 900));
    if (w !== lastW) { lastW = w; resampleText(); } else measure();
  }

  function sceneAt(y: number) {
    if (y <= he[0]) return { a: 0, b: 0, t: 0 };
    for (let i = 0; i < hs.length - 1; i++) {
      if (y < hs[i + 1]) {
        if (y <= he[i]) return { a: i, b: i, t: 0 };
        const t = (y - he[i]) / (hs[i + 1] - he[i]);
        return { a: i, b: i + 1, t: Math.min(1, Math.max(0, (t - 0.18) / 0.55)) };
      }
    }
    const last = hs.length - 1;
    return { a: last, b: last, t: 0 };
  }

  // ---------- Pointer ----------
  const mouse = { x: 9, y: 9, px: 0, py: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.x = 9; mouse.y = 9; });

  // ---------- Loop ----------
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  // Theme: glowing light on dark, printed ink on light. Colours come from the CSS variables.
  let orgCols: (Color | null)[] = [];
  function applyTheme() {
    const light = document.documentElement.dataset.theme === 'light';
    const cs = getComputedStyle(document.documentElement);
    const css = (v: string) => new Color(cs.getPropertyValue(v).trim() || '#888888');
    u.uLight.value = light ? 1 : 0;
    (u.uBase.value as Color).copy(light ? css('--ink') : new Color(0.93, 0.92, 0.88));
    (u.uP1.value as Color).copy(css('--dexter'));
    (u.uP2.value as Color).copy(css('--spike'));
    (u.uP3.value as Color).copy(css('--spiky'));
    (u.uP4.value as Color).copy(css('--edu'));
    orgCols = ORG_VARS.map((v) => (v ? css(v) : null));
    material.blending = light ? NormalBlending : AdditiveBlending;
    material.needsUpdate = true;
    if (reduce) requestAnimationFrame(frame);
  }
  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  let smoothY = scrollY, last = performance.now(), frames = 0, fps = 60, fpsT = last, current = 0;
  let running = true;
  const poseY = (i: number, p: Pose) => (p.text ? (smoothY - hs[i]) * upx() : p.y);

  function frame(now: number) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frames++;
    if (now - fpsT > 1000) { fps = Math.round((frames * 1000) / (now - fpsT)); frames = 0; fpsT = now; }

    if (!reduce) { u.uTime.value += dt; u.uIntro.value = Math.min(1, u.uIntro.value + dt * 0.55); }
    smoothY = reduce ? scrollY : lerp(smoothY, scrollY, 1 - Math.pow(0.0008, dt));
    const s = sceneAt(smoothY);
    u.uA.value = s.a; u.uB.value = s.b; u.uMix.value = s.t;
    current = s.t > 0.5 ? s.b : s.a;

    // dynamic word tween (the front buffer is the target)
    const k = reduce ? 1 : Math.min(1, (now - tweenStart) / 1100);
    u.uDynMix.value = dynFront === 'B' ? k : 1 - k;

    const poses = narrowMq.matches ? NARROW : WIDE;
    const pa = poses[s.a], pb = poses[s.b];
    const e = s.t * s.t * (3 - 2 * s.t);
    const still = lerp(pa.text || pa.screen ? 1 : 0, pb.text || pb.screen ? 1 : 0, e);

    // organisation colour for the architecture scenes
    const ca = orgCols[s.a], cb = orgCols[s.b];
    if (ca || cb) (u.uOrg.value as Color).copy(ca && cb ? ca.clone().lerp(cb, e) : (ca || cb)!);
    u.uOrgAmt.value = lerp(ca ? 0.75 : 0, cb ? 0.75 : 0, e);

    mouse.px = lerp(mouse.px, Math.abs(mouse.x) > 2 ? 0 : mouse.x, 0.05);
    mouse.py = lerp(mouse.py, Math.abs(mouse.y) > 2 ? 0 : mouse.y, 0.05);
    const par = 1 - still;
    group.position.set(lerp(pa.x, pb.x, e), lerp(poseY(s.a, pa), poseY(s.b, pb), e), 0);
    group.rotation.set(
      lerp(pa.rx, pb.rx, e) - mouse.py * 0.1 * par,
      lerp(pa.ry, pb.ry, e) + mouse.px * 0.22 * par,
      lerp(pa.rz, pb.rz, e),
    );
    group.scale.setScalar(lerp(pa.scale, pb.scale, e));
    u.uOpacity.value = lerp(pa.op, pb.op, e);
    u.uText.value = still;
    u.uMouse.value.set(mouse.x, mouse.y);

    // labels for the architecture that is (mostly) on screen
    group.updateMatrixWorld();
    labels.forEach((set, ai) => {
      const sceneIdx = ai + 1;
      const w = (s.a === sceneIdx ? 1 - e : 0) + (s.b === sceneIdx ? e : 0);
      const op = Math.max(0, (w - 0.75) / 0.25);
      for (const l of set) {
        if (op <= 0) { if (l.el.style.opacity !== '0') l.el.style.opacity = '0'; continue; }
        const above = l.nd.at === 'above';
        l.v.set(l.nd.x, above ? l.nd.y + l.nd.r + 0.08 : l.nd.y - l.nd.r - 0.08, l.nd.z ?? 0).applyMatrix4(points.matrixWorld).project(camera);
        const x = (l.v.x * 0.5 + 0.5) * innerWidth, y = (-l.v.y * 0.5 + 0.5) * innerHeight;
        l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${above ? '-100%' : '0'})`;
        l.el.style.opacity = String(op * Math.min(1, u.uOpacity.value + 0.2));
      }
    });

    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(frame);
  }

  let rt: number | undefined;
  addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(resize, 120); });
  new ResizeObserver(() => measure()).observe(document.body);
  if (reduce) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !reduce) { last = performance.now(); requestAnimationFrame(frame); }
  });

  resize();
  requestAnimationFrame(frame);
  canvas.classList.add('is-ready');
  document.documentElement.classList.add('particles-on');
  return { count, fps: () => fps, scene: () => SCENE_NAMES[current], setWord };
}
