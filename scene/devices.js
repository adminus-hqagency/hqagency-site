/* HQ Agency: the laptop and the phone at the top of the home page.
   One WebGL canvas. The page scroll (0 to 5, one unit per step) moves both devices, the camera and what is on
   their screens. It draws only when something changes, so it costs nothing while the page stands still.
   Models are built here in code: 1 unit is about 10 cm, ground at y = 0, fronts face +z. */
import * as THREE from './vendor/three.module.min.js';
import { desktop, phonePage, phoneBooking, phoneChat, ready } from './screens.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const std = (o) => new THREE.MeshStandardMaterial(o);

/* ================= shapes ================= */
function outline(w, h, r) { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, PI * 1.5); return s; }
/* smooth shading across soft edges, crisp across hard ones */
function soften(g, deg = 40) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = p.count, N = new Float32Array(n * 3), F = [], at = new Map(), a = V(), b = V(), c = V(), lim = Math.cos(deg * PI / 180);
  const key = (i) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); F.push(f); for (let j = 0; j < 3; j++) { const k = key(i + j); at.has(k) ? at.get(k).push(f) : at.set(k, [f]); } }
  const U = new Map(F.map((f) => [f, f.clone().normalize()])); for (let i = 0; i < n; i++) { const f = U.get(F[Math.floor(i / 3)]); a.set(0, 0, 0); for (const o of at.get(key(i))) if (U.get(o).dot(f) > lim) a.add(o); a.normalize().toArray(N, i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
/* a plate with round corners and a soft edge, centred, d thick along z */
const plate = (w, h, r, d, bv = d * 0.3) => { const g = new THREE.ExtrudeGeometry(outline(w, h, r), { depth: d - 2 * bv, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -d / 2 + bv); return soften(g); };
/* a flat round-cornered face with 0..1 uvs */
const face = (w, h, r) => { const g = new THREE.ShapeGeometry(outline(w, h, r), 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
const add = (to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); to.add(m); return m; };
function sheet(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.x = c.getContext('2d'); paint?.(t.x, w, h); return t; }

/* ================= materials ================= */
const body = std({ color: 0x9b9a98, roughness: 0.36, metalness: 0.9 }), edge = std({ color: 0xa3a19d, roughness: 0.2, metalness: 0.96 }), black = std({ color: 0x0a0a0b, roughness: 0.34 }), key = std({ color: 0x141517, roughness: 0.62 }), well = std({ color: 0x1b1c1f, roughness: 0.75 }), pad = std({ color: 0xa2a19f, roughness: 0.27, metalness: 0.86 }), rubber = std({ color: 0x0d0d0e, roughness: 0.95 }), backGlass = std({ color: 0x26282c, roughness: 0.3, metalness: 0.45 }), lens = std({ color: 0x07090d, roughness: 0.04, metalness: 0.5, envMapIntensity: 1.6 });
/* only the reflections of the room, laid over a screen */
const gloss = std({ color: 0, roughness: 0.1, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false });
/* a lit screen: a tall page seen through a window (y, h), and a second one that slides in from the right (k) */
function screen(a, b = a) {
  return new THREE.ShaderMaterial({ toneMapped: false, uniforms: { a: { value: a }, b: { value: b }, wa: { value: new THREE.Vector2(0, 1) }, wb: { value: new THREE.Vector2(0, 1) }, k: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D a, b; uniform vec2 wa, wb; uniform float k; varying vec2 u; void main(){ float e = 1. - k; vec4 A = texture2D(a, vec2(clamp(u.x + k * .3, 0., 1.), wa.x + u.y * wa.y)), B = texture2D(b, vec2(clamp(u.x - e, 0., 1.), wb.x + u.y * wb.y)); vec3 c = mix(A.rgb * (1. - .35 * k), B.rgb, step(e, u.x)); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' });
}

/* ================= the laptop: w is the width of the screen; origin under the middle of the base ================= */
const KEYS = [[...'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'.split(' ').map((s) => [1.035, s]), [1.045, '']], [...'` 1 2 3 4 5 6 7 8 9 0 - ='.split(' ').map((s) => [1, s]), [1.5, 'delete']], [[1.5, 'tab'], ...[...'QWERTYUIOP[]\\'].map((s) => [1, s])], [[1.75, 'caps'], ...[..."ASDFGHJKL;'"].map((s) => [1, s]), [1.75, 'return']], [[2.25, 'shift'], ...[...'ZXCVBNM,./'].map((s) => [1, s]), [2.25, 'shift']], [[1, 'fn'], [1, 'ctrl'], [1, 'opt'], [1.25, 'cmd'], [5, ''], [1.25, 'cmd'], [1, 'opt'], [1, '‹'], [1, '⌃'], [1, '›']]];
function laptop(mat, w = 3, tilt = 0.24) {
  const g = new THREE.Group(), sh = w * 0.625, W = w * 1.034, D = w * 0.7, t = w * 0.019, top = t + 0.012, flat = -PI / 2;
  add(g, plate(W, D, w * 0.034, t, t * 0.42), body, 0, 0.012 + t / 2, 0, flat); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.014, 20), rubber, x * W * 0.42, 0.007, z * D * 0.4);
  /* keyboard */
  const kw = w * 0.86, u = kw / 14.5, kd = u * 5.62, kz = -D * 0.155; add(g, face(kw + u * 0.24, kd + u * 0.2, u * 0.16), well, 0, top + 0.0012, kz, flat);
  const caps = [], o = new THREE.Object3D(); let z = -kd / 2;
  KEYS.forEach((row, r) => { const h = r ? 1 : 0.62; let x = -kw / 2; for (const [n, s] of row) { caps.push([x + n * u / 2, z + h * u / 2, n, h, s]); x += n * u; } z += h * u; });
  const im = new THREE.InstancedMesh(plate(u * 0.88, u * 0.88, u * 0.13, 0.014, 0.005), key, caps.length); caps.forEach(([x, zz, n, h], i) => { o.position.set(x, top + 0.006, kz + zz); o.rotation.set(flat, 0, 0); o.scale.set((n - 0.12) / 0.88, (h - 0.12) / 0.88, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); g.add(im);
  const letters = sheet(1450, 562, (x) => { x.fillStyle = '#d9dade'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [cx, cz, , h, s] of caps) { x.font = `500 ${s.length > 1 ? 19 : 32}px system-ui, sans-serif`; x.fillText(s, (cx + kw / 2) / u * 100, (cz + kd / 2) / u * 100 + (h < 1 ? 0 : 2)); } });
  add(g, new THREE.PlaneGeometry(kw, kd), new THREE.MeshBasicMaterial({ map: letters, transparent: true, depthWrite: false }), 0, top + 0.0138, kz, flat);
  /* speakers, trackpad, the notch you open it by */
  const holes = sheet(64, 512, (x) => { x.fillStyle = 'rgba(8,8,9,.8)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 48; j++) { x.beginPath(); x.arc(6 + i * 10.4, 6 + j * 10.6, 2.6, 0, 7); x.fill(); } }), grille = new THREE.MeshBasicMaterial({ map: holes, transparent: true, depthWrite: false }); for (const s of [-1, 1]) add(g, new THREE.PlaneGeometry(w * 0.042, kd), grille, s * w * 0.476, top + 0.0014, kz, flat);
  add(g, face(w * 0.372, D * 0.352, 0.035), well, 0, top + 0.001, D * 0.286, flat); add(g, face(w * 0.369, D * 0.347, 0.033), pad, 0, top + 0.0018, D * 0.286, flat); add(g, plate(w * 0.14, 0.02, 0.0095, 0.012, 0.003), well, 0, top - 0.004, D / 2 - 0.004);
  /* lid */
  const lid = new THREE.Group(), H = sh + w * 0.044, lt = t * 0.56; lid.position.set(0, top - 0.004, -D / 2 + t * 0.6); lid.rotation.x = -tilt; g.add(lid); add(g, new THREE.CylinderGeometry(t * 0.48, t * 0.48, W * 0.86, 24), black, 0, top - t * 0.1, -D / 2 + t * 0.55, 0, 0, PI / 2);
  add(lid, plate(W, H, w * 0.03, lt, lt * 0.4), body, 0, H / 2, 0); add(lid, face(W - 0.028, H - 0.028, w * 0.026), black, 0, H / 2, lt / 2 + 0.0012);
  const cy = w * 0.024 + sh / 2 - 0.006; add(lid, face(w * 0.985, sh, w * 0.011), mat, 0, cy, lt / 2 + 0.0028); add(lid, face(w * 0.985, sh, w * 0.011), gloss, 0, cy, lt / 2 + 0.0044); add(lid, new THREE.CircleGeometry(0.011, 20), lens, 0, H - w * 0.011, lt / 2 + 0.003);
  return g;
}

/* ================= the phone: h tall; origin in its middle, so it can turn ================= */
function phone(mat, h = 1.62) {
  const g = new THREE.Group(), w = h * 0.487, d = h * 0.054, r = h * 0.082, cyl = (a, b, n = 40) => new THREE.CylinderGeometry(a, a, b, n);
  add(g, plate(w, h, r, d, d * 0.3), edge); add(g, plate(w * 0.985, h * 0.9925, r * 0.94, d * 1.03, d * 0.2), black); add(g, face(w * 0.955, h * 0.978, r * 0.86), backGlass, 0, 0, -d * 0.517, 0, PI);
  const sw = w * 0.942, sh = sw * 812 / 390; add(g, face(sw, sh, r * 0.82), mat, 0, 0, d * 0.519); add(g, face(w * 0.966, h * 0.984, r * 0.9), gloss, 0, 0, d * 0.524);
  add(g, face(w * 0.3, h * 0.034, h * 0.0169), rubber, 0, sh / 2 - h * 0.037, d * 0.5215); add(g, new THREE.CircleGeometry(h * 0.0075, 24), lens, w * 0.105, sh / 2 - h * 0.037, d * 0.5222);
  for (const [x, y, l] of [[1, 0.13, 0.105], [-1, 0.24, 0.036], [-1, 0.165, 0.068], [-1, 0.08, 0.068]]) add(g, plate(d * 0.32, h * l, d * 0.15, 0.014, 0.004), edge, x * (w / 2 + 0.002), h * y, 0, 0, PI / 2, 0);
  for (const [x, y] of [[1, 0.4], [-1, 0.4], [1, -0.4], [-1, -0.4]]) add(g, new THREE.BoxGeometry(0.004, h * 0.006, d * 0.7), black, x * (w / 2 - 0.001), h * y, 0);
  add(g, plate(w * 0.5, w * 0.5, w * 0.13, d * 0.3, d * 0.1), backGlass, w * 0.19, h / 2 - w * 0.31, -d * 0.6); // seen from behind it sits top left
  for (const [x, y] of [[0.3, 0.2], [0.3, 0.42], [0.09, 0.31]]) { add(g, cyl(w * 0.093, d * 0.22), edge, w * x, h / 2 - w * y, -d * 0.82, PI / 2); add(g, cyl(w * 0.074, d * 0.24), lens, w * x, h / 2 - w * y, -d * 0.83, PI / 2); }
  return g;
}

/* ================= the five steps ================= */
/* L, P: x, y, z, turn, lean. C: what the camera looks at (x, y), the width and height it must show, how high it sits. */
const T = PI * 2, STEPS = [
  { L: [-0.42, 0, 0, 0.3, 0], P: [1.52, 0.98, 0.95, -0.36, -0.03], C: [0.16, 0.93, 4.75, 2.6, 0.22] },
  { L: [0, 0, 0, -0.2, 0], P: [4.3, 1.1, 0.9, -0.9, 0], C: [0.02, 0.98, 3.75, 2.45, 0.17] },
  { L: [1.35, 0, -2.1, -0.5, 0], P: [0.05, 1.02, 1.2, T + 0.3, -0.03], C: [0.3, 0.96, 2.8, 2.42, 0.09] },
  { L: [0.85, 0, -0.75, -0.34, 0], P: [-0.75, 1.0, 1.05, T + 0.34, -0.03], C: [0.28, 0.98, 4.1, 2.4, 0.14] },
  { L: [1.5, 0, -2.2, -0.55, 0], P: [0.1, 1.02, 1.3, T - 0.3, -0.03], C: [0.32, 0.96, 2.8, 2.46, 0.08] },
];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const run = (x, pts) => { for (let i = 1; i < pts.length; i++) if (x < pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * ease((x - a) / (b - a)); } return pts[pts.length - 1][1]; };

function build(small) {
  const DW = small ? 1296 : 1728, DH = DW * 0.625, PW = small ? 585 : 780, PH = Math.round(PW * 812 / 390), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.5, 60);
  const page = sheet(DW, Math.round(DW * 2640 / 1440)), tall = sheet(PW, Math.round(PW * 1686 / 390)), book = sheet(PW, PH), chat = sheet(PW, PH), lm = screen(page), pm = screen(tall, book); let info, full, bs = -1, cs = -1;
  const paint = () => { info = desktop(page.x, DW); full = phonePage(tall.x, PW); page.needsUpdate = tall.needsUpdate = true; bs = cs = -1; };
  const L = laptop(lm), P = phone(pm); scene.add(L, P);
  /* soft studio shadows: a tight one where the device meets the table and a wide one around it */
  const shade = (w, d, tight) => { const f = 256, t = sheet(f * 2, f * 2, (x) => { const blob = (k, blur, a) => { x.shadowColor = `rgba(20,20,23,${a})`; x.shadowBlur = blur; x.shadowOffsetX = 4 * f; x.fillStyle = '#000'; x.beginPath(); x.roundRect(f - f * k / 2 - 4 * f, f - f * k / 2, f * k, f * k, 14); x.fill(); }; blob(0.9, 105, 0.42); blob(0.98, 70, 0.34); if (tight) blob(0.99, 18, 0.5); }); const m = add(scene, new THREE.PlaneGeometry(w * 2, d * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), 0, 0.001, 0, -PI / 2); m.rotation.order = 'YXZ'; return m; };
  const LS = shade(3.1, 2.1, true), PS = shade(0.86, 0.34, false);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-2.6, 7.5, 4.6); scene.add(sun);
  const win = (v, y, view, all) => v.set(1 - (y + view) / all, view / all); paint();
  return { scene, cam, paint,
    /* x: 0 to 5 along the steps. wide: the words stand on the left, so the devices keep to the right */
    pose(x, W, H, wide, px = 0, py = 0) {
      const s = clamp(x - 0.5, 0, STEPS.length - 1), i = Math.min(STEPS.length - 2, Math.floor(s)), t = ease((s - i - 0.16) / 0.68), a = STEPS[i], b = STEPS[i + 1], l = lerp(a.L, b.L, t), p = lerp(a.P, b.P, t), c = lerp(a.C, b.C, t);
      L.position.set(l[0], l[1], l[2]); L.rotation.y = l[3] + px * 0.05; P.position.set(p[0], p[1] + Math.sin(t * PI) * 0.1, p[2]); P.rotation.set(p[4] + py * 0.05, p[3] + px * 0.12, 0); LS.position.set(l[0], 0.001, l[2]); LS.rotation.y = L.rotation.y; PS.position.set(p[0], 0.002, p[2]); PS.rotation.y = P.rotation.y;
      const k = 1440 / DW, all = page.image.height * k, end = info.height - 900; win(lm.uniforms.wa.value, Math.min(end, run(x, [[1.12, 0], [1.42, info.at.packs - 60], [1.62, info.at.packs - 60], [1.92, info.at.shine - 160], [2.7, info.at.shine - 160], [3.1, info.at.booking]])), 900, all);
      const u = pm.uniforms, q = tall.image.height * 390 / PW; win(u.wa.value, run(x, [[2.1, 0], [2.42, 496], [2.55, 496], [2.86, full.height - 812]]), 812, q);
      const bn = x < 3.25 ? 0 : x < 3.45 ? 1 : x < 3.68 ? 2 : 3, cn = clamp(Math.floor((x - 4.1) / 0.11) + 1, 1, 5); if (bn !== bs) { bs = bn; phoneBooking(book.x, PW, bn); book.needsUpdate = true; } if (cn !== cs) { cs = cn; phoneChat(chat.x, PW, cn); chat.needsUpdate = true; }
      if (x < 3.5) { u.a.value = tall; u.b.value = book; u.k.value = ease((x - 2.88) / 0.22); } else { u.a.value = book; u.wa.value.set(0, 1); u.b.value = chat; u.k.value = ease((x - 3.88) / 0.22); }
      /* fit c's window into the free part of the frame */
      const asp = W / H, tan = Math.tan(cam.fov * PI / 360), q2 = clamp((asp - 1.3) / 0.3), part = wide ? 0.53 + 0.07 * q2 : 1, room = wide ? 1 : 0.96 - 0.15 * clamp((asp - 1.1) / 0.5), dist = Math.max(c[3] / 2 / tan, c[2] / part / 2 / (tan * asp)) / room, look = V(c[0], c[1], 0), dir = V(px * 0.05, c[4] - py * 0.03, 1).normalize();
      cam.aspect = asp; cam.position.copy(look).addScaledVector(dir, dist); cam.lookAt(look); if (wide) cam.setViewOffset(W, H, -W * (0.225 - 0.035 * q2), H * 0.035, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    } };
}
/* the light: a pale studio with one long lamp overhead and one on each side */
function renderer(scene) {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.NeutralToneMapping; R.setClearColor(0, 0);
  const s = new THREE.Scene(), b = new THREE.BoxGeometry(1, 1, 1), lamp = (c, k, sx, sy, sz, x, y, z, side = THREE.FrontSide) => { const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); s.add(m); };
  lamp(0xb9bcc0, 0.62, 20, 12, 20, 0, 4, 0, THREE.BackSide); lamp(0xffffff, 9, 9, 0.1, 2.2, 0, 8.6, 1); lamp(0xffffff, 6, 0.1, 6, 2, -8, 3.6, 1.5); lamp(0xffffff, 4, 0.1, 6, 1.4, 8, 3.6, 3); lamp(0x1c1f24, 0.5, 4, 7, 0.1, 3.4, 2, 9); lamp(0x1c1f24, 0.5, 4, 7, 0.1, -4.6, 2, 9);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(s, 0.025).texture; pm.dispose(); return R;
}

/* ================= on the page ================= */
/* progress(): where the scroll is, 0 to 1. Returns { go(step) } for pages that don't follow the scroll. */
export async function start({ host, progress, wide, onfail }) {
  const st = build(innerWidth < 760), R = renderer(st.scene), el = R.domElement; el.className = 'scene__canvas'; el.setAttribute('aria-hidden', 'true');
  let raf = 0, last = 0, x = progress() * 5, px = 0, py = 0, mx = 0, my = 0, seen = true, dead = false, ratio = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.75 : 2), slow = 0, W = 1, H = 1, still = !!progress.fixed;
  const die = () => { if (dead) return; dead = true; host.classList.remove('is-live'); el.remove(); onfail?.(); }; R.debug.onShaderError = die; el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); die(); });
  const size = () => { W = Math.max(1, host.clientWidth); H = Math.max(1, host.clientHeight); R.setPixelRatio(ratio); R.setSize(W, H, false); };
  const draw = () => { st.pose(x, W, H, wide(), px, py); R.render(st.scene, st.cam); };
  const tick = (now) => {
    raf = 0; if (dead || !seen || document.hidden) { last = 0; return; } const ms = last ? now - last : 16, k = 1 - Math.exp(-Math.min(0.05, ms / 1000) * 9), to = progress() * 5; if (last && ms > 34) { if (++slow > 14 && ratio > 0.8) { ratio *= 0.8; slow = 0; size(); } } else slow = Math.max(0, slow - 1); last = now;
    if (still) x = to; else { x += (to - x) * k; px += (mx - px) * k * 0.6; py += (my - py) * k * 0.6; } draw(); if (!still && (Math.abs(to - x) > 0.0004 || Math.abs(mx - px) > 0.002 || Math.abs(my - py) > 0.002)) raf = requestAnimationFrame(tick); else last = 0;
  };
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
  await ready; st.paint(); size(); host.append(el); st.pose(x, W, H, wide()); await R.compileAsync(st.scene, st.cam).catch(() => {}); if (dead) return null; draw(); host.classList.add('is-live');
  new ResizeObserver(() => { size(); if (!dead) draw(); }).observe(host); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { rootMargin: '60px' }).observe(host); document.addEventListener('visibilitychange', wake);
  if (!still) { addEventListener('scroll', wake, { passive: true }); if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (seen) wake(); }, { passive: true }); }
  return { go: wake };
}
/* one still picture (../scene-tools/stills.mjs, outside the published site) */
export async function picture(x, w, h, wide) {
  const st = build(false), R = renderer(st.scene); await ready; st.paint(); R.setPixelRatio(1); R.setSize(w, h, false); st.pose(x, w, h, wide); R.render(st.scene, st.cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(R.domElement, 0, 0); return c.toDataURL('image/webp', 0.9);
}
