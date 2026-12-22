/* HQ Agency 3D kit: buildings, devices and props for the main street and the website builder.
   1 unit = 1 metre, ground at y = 0, fronts face +z. Everything is drawn from code: no model files. */
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const io = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const std = (o) => new THREE.MeshStandardMaterial(o);

/* ---------- small geometry helpers ---------- */
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const rbox = (w, h, d, r = 0.03, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);
export const cyl = (r, h, r2 = r, s = 28) => new THREE.CylinderGeometry(r2, r, h, s, 1);
export const mesh = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m;
};
export const group = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p?.add(g); return g; };
export const flat = (m) => { m.castShadow = false; return m; };
export function many(parent, geo, mat, at, shadow = true) {
  const im = new THREE.InstancedMesh(geo, mat, at.length), o = new THREE.Object3D();
  at.forEach(([x, y, z, ry = 0, s = 1, rx = 0, rz = 0], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = im.receiveShadow = shadow; im.computeBoundingSphere(); parent.add(im); return im;
}
/* several shapes as one draw call: [geometry, x, y, z, rx, ry, rz] */
export function merge(list) {
  const P = [], N = []; let n = 0;
  for (const [geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of list) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
    P.push(g.attributes.position.array); N.push(g.attributes.normal.array); n += g.attributes.position.array.length;
  }
  const cat = (a) => { const o = new Float32Array(n); let i = 0; for (const k of a) { o.set(k, i); i += k.length; } return o; };
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(cat(P), 3)); out.setAttribute('normal', new THREE.BufferAttribute(cat(N), 3)); return out;
}
export const tube = (pts, r, seg = 24, rad = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, rad);
/* a smooth skin over cross-sections: at(u) gives the ring of [x, y, z] points for one station */
function loft(rings) {
  const n = rings[0].length, P = [], I = [];
  rings.forEach((r) => r.forEach((p) => P.push(...p)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; I.push(a, c, b, b, c, d); }
  const cap = (o, flip) => { const c = P.length / 3, m = [0, 1, 2].map((k) => rings[o].reduce((s, p) => s + p[k], 0) / n); P.push(...m); rings[o].forEach((q) => P.push(...q)); for (let j = 0; j < n; j++) { const a = c + 1 + j, b = c + 1 + (j + 1) % n; flip ? I.push(c, b, a) : I.push(c, a, b); } };
  cap(0, false); cap(rings.length - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/* ---------- canvas textures ---------- */
export function canvasTex(w, h, paint, { repeat = null, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); paint(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.ctx = x; return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const brickTex = (base, grout, rep) => canvasTex(256, 256, (x) => {
  x.fillStyle = grout; x.fillRect(0, 0, 256, 256); const c = new THREE.Color();
  for (let r = 0; r < 16; r++) for (let i = -1; i < 9; i++) { c.set(base).offsetHSL((rnd() - 0.5) * 0.012, 0, (rnd() - 0.5) * 0.07); x.fillStyle = '#' + c.getHexString(); x.fillRect(i * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); }
}, { repeat: rep });
const speckle = (base, amt, rep, n = 5000) => canvasTex(256, 256, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 256, 256); const c = new THREE.Color();
  for (let i = 0; i < n; i++) { c.set(base).offsetHSL(0, 0, (rnd() - 0.5) * amt); x.fillStyle = '#' + c.getHexString(); x.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
}, { repeat: rep });

/* ---------- materials ---------- */
let M = null;
export function mats() {
  if (M) return M;
  M = {
    ink: std({ color: 0x17171a, roughness: 0.55 }), dark: std({ color: 0x2a2b30, roughness: 0.6 }), frame: std({ color: 0x1d1e22, roughness: 0.38, metalness: 0.6 }),
    alu: std({ color: 0xc9ccd1, roughness: 0.3, metalness: 0.92 }), space: std({ color: 0x54565d, roughness: 0.36, metalness: 0.85 }), steel: std({ color: 0x9a9da3, roughness: 0.42, metalness: 0.8 }),
    white: std({ color: 0xf4f3f0, roughness: 0.62 }), cream: std({ color: 0xe5dfd2, roughness: 0.85 }), stone: std({ color: 0xcfcac0, roughness: 0.88 }),
    orange: std({ color: 0xff5b23, roughness: 0.5 }), wood: std({ color: 0x9a6b45, roughness: 0.62 }), darkwood: std({ color: 0x4f3626, roughness: 0.6 }),
    rubber: std({ color: 0x141416, roughness: 0.9 }), leaf: std({ color: 0x4e7040, roughness: 0.95, envMapIntensity: 0.6 }), leaf2: std({ color: 0x3e5c35, roughness: 0.95, envMapIntensity: 0.5 }), pine: std({ color: 0x48684a, roughness: 0.95, envMapIntensity: 0.7, side: THREE.DoubleSide }), trunk: std({ color: 0x5b4636, roughness: 0.95 }),
    glass: std({ color: 0x14191d, roughness: 0.06, metalness: 0.35, envMapIntensity: 1.3 }), pane: std({ color: 0x3a464d, roughness: 0.08, metalness: 0.4, envMapIntensity: 1.25 }),
    snow: std({ color: 0xffffff, roughness: 0.95, envMapIntensity: 1.1 }), warm: new THREE.MeshBasicMaterial({ color: 0xffe2b4 }), bulb: new THREE.MeshBasicMaterial({ color: 0xfff2dc }), bulbO: new THREE.MeshBasicMaterial({ color: 0xff7a3c }),
    concrete: std({ map: speckle('#bdbab4', 0.05, [6, 2]), roughness: 0.95 }), walk: std({ map: canvasTex(256, 256, (x) => { x.fillStyle = '#d3d0ca'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '90,86,80'},.12)`; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); } x.strokeStyle = '#b3afa8'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); }, { repeat: [1, 1] }), roughness: 0.95 }),
    road: std({ map: speckle('#3a3b3f', 0.05, [22, 4]), roughness: 0.96 }),
  };
  return M;
}
const wallMats = {};
export function wall(kind) {
  return wallMats[kind] ||= {
    brick: () => std({ map: brickTex('#99604b', '#c9b9a8', [1.6, 1.6]), roughness: 0.92, envMapIntensity: 0.7 }),
    grey: () => std({ map: brickTex('#6d6e72', '#8d8e91', [1.6, 1.6]), roughness: 0.92, envMapIntensity: 0.7 }),
    cream: () => std({ map: speckle('#e6dfd0', 0.04, [2, 2]), roughness: 0.95, envMapIntensity: 0.8 }),
    siding: () => std({ map: canvasTex(64, 256, (x) => { for (let i = 0; i < 16; i++) { const g = x.createLinearGradient(0, i * 16, 0, i * 16 + 16); g.addColorStop(0, '#f7f6f3'); g.addColorStop(0.86, '#ebe9e4'); g.addColorStop(1, '#b9b6af'); x.fillStyle = g; x.fillRect(0, i * 16, 64, 16); } }, { repeat: [1, 1] }), roughness: 0.8 }),
    shingle: () => std({ map: brickTex('#45474d', '#36373c', [3, 3]), roughness: 0.95, envMapIntensity: 0.5 }),
  }[kind]();
}
/* world-scaled uvs, so bricks stay the same size on every wall */
function tiled(geo, s = 1) { const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); u.setXY(i, (ax > 0.5 ? p.getZ(i) : p.getX(i)) * s, (ay > 0.5 ? p.getZ(i) : p.getY(i)) * s); } return geo; }

/* ---------- signs and screens ---------- */
export function sign(p, text, w, h, x, y, z, { bg = '#17171a', fg = '#f6f3ec', font = '700 0.5em "Inter Tight", sans-serif', spacing = 0 } = {}) {
  const t = canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font.replace(/([\d.]+)em/, (_, k) => k * H + 'px'); if ('letterSpacing' in c) c.letterSpacing = spacing * H + 'px'; c.fillText(text, W / 2 + spacing * H / 2, H * 0.53, W * 0.92); });
  const m = mats(), g = group(p, x, y, z); mesh(g, box(w, h, 0.09), m.ink);
  const f = mesh(g, new THREE.PlaneGeometry(w - 0.02, h - 0.02), std({ map: t, roughness: 0.6 }), 0, 0, 0.047); f.castShadow = false; return g;
}
export const screenMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
/* a rounded rectangle with 0..1 uvs */
function roundPlane(w, h, r) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ShapeGeometry(s, 10), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g;
}
/* phone, h tall, standing on its short edge. Origin: middle of the bottom edge. */
export function phone(tex, h = 1.6) {
  const m = mats(), g = new THREE.Group(), b = group(g, 0, h / 2, 0), w = h * 0.482, d = h * 0.052, r = h * 0.072;
  const ext = (W, H, R, D, mat, z) => { const s = new THREE.Shape(), a = W / 2, q = H / 2; s.moveTo(-a + R, -q); s.lineTo(a - R, -q); s.absarc(a - R, -q + R, R, -Math.PI / 2, 0); s.lineTo(a, q - R); s.absarc(a - R, q - R, R, 0, Math.PI / 2); s.lineTo(-a + R, q); s.absarc(-a + R, q - R, R, Math.PI / 2, Math.PI); s.lineTo(-a, -q + R); s.absarc(-a + R, -q + R, R, Math.PI, Math.PI * 1.5); const bv = D * 0.16; return mesh(b, new THREE.ExtrudeGeometry(s, { depth: D - 2 * bv, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 4, curveSegments: 14 }), mat, 0, 0, z - D / 2 + bv); };
  ext(w, h, r, d, m.space, 0); ext(w * 0.965, h * 0.982, r * 0.88, d * 0.25, m.rubber, d * 0.42);
  const s = mesh(b, roundPlane(w * 0.925, h * 0.963, r * 0.76), screenMat(tex), 0, 0, d * 0.552); s.castShadow = false;
  flat(mesh(b, new THREE.CapsuleGeometry(h * 0.0115, w * 0.17, 6, 14), m.rubber, 0, h * 0.452, d * 0.553, 0, 0, Math.PI / 2)).scale.z = 0.1;
  mesh(b, box(h * 0.008, h * 0.1, d * 0.4), m.space, w / 2 + h * 0.002, h * 0.14, 0);
  return { g, body: b, screen: s, w, h };
}
/* laptop with a w-wide lid. Origin: middle of the base, front edge toward +z. tilt = lid angle past upright */
export function laptop(tex, w = 3, tilt = 0.2) {
  const m = mats(), g = new THREE.Group(), sh = w * 0.625, d = w * 0.66, t = w * 0.02;
  mesh(g, rbox(w * 1.03, t, d, t * 0.45, 4), m.alu, 0, t / 2 + 0.004, 0);
  flat(mesh(g, new THREE.PlaneGeometry(w * 0.9, d * 0.44), std({ color: 0x232428, roughness: 0.7 }), 0, t + 0.006, -d * 0.17, -Math.PI / 2));
  const keys = [], kw = w * 0.9 / 14.6, kd = d * 0.44 / 5.4; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) if (!(r === 4 && c > 3 && c < 9)) keys.push([(c - 6.5) * kw * 1.035, t + 0.008, -d * 0.17 + (r - 2) * kd * 1.04]); keys.push([0, t + 0.008, -d * 0.17 + 2 * kd * 1.04, 0, [5.1, 1, 1]]);
  many(g, box(kw * 0.86, t * 0.12, kd * 0.82), m.ink, keys, false);
  flat(mesh(g, new THREE.PlaneGeometry(w * 0.36, d * 0.33), std({ color: 0xb9bcc2, roughness: 0.42, metalness: 0.8 }), 0, t + 0.006, d * 0.27, -Math.PI / 2));
  const lid = group(g, 0, t, -d / 2 + t * 0.5); lid.rotation.x = -tilt;
  mesh(lid, rbox(w * 1.03, sh + w * 0.05, t * 0.7, t * 0.32, 4), m.alu, 0, (sh + w * 0.05) / 2, 0);
  flat(mesh(lid, roundPlane(w * 1.012, sh + w * 0.034, w * 0.014), m.rubber, 0, (sh + w * 0.05) / 2, t * 0.37));
  const s = flat(mesh(lid, roundPlane(w * 0.975, sh - w * 0.012, w * 0.006), screenMat(tex), 0, (sh + w * 0.05) / 2 + w * 0.003, t * 0.4));
  mesh(g, cyl(t * 0.42, w * 0.86), m.dark, 0, t * 0.95, -d / 2 + t * 0.4, 0, 0, Math.PI / 2);
  return { g, lid, screen: s, w, h: sh };
}

/* ---------- planting, lamps, street furniture ---------- */
function skirt(r, h, n, jag) { // one tier: a cone whose edge is broken into branch tips that droop
  const P = [], I = [], R = 5, N = n * 2; for (let i = 0; i <= R; i++) for (let k = 0; k < N; k++) { const t = i / R, a = (k + (i % 2) * 0.0) / N * Math.PI * 2, tip = k % 2 ? 1 : 1 - jag * t, w = 1 + Math.sin(k * 2.7) * 0.07 * t; P.push(Math.cos(a) * r * t * tip * w, h * (1 - Math.pow(t, 0.82)) - (k % 2 ? 0.1 * r * t * t : 0), Math.sin(a) * r * t * tip * w); }
  for (let i = 0; i < R; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N, c = a + N, d = b + N; I.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); return q;
}
export function tree(p, x, z, s = 1, snow = false) {
  const m = mats(), g = group(p, x, 0, z, x); g.scale.setScalar(s); mesh(g, cyl(0.13, 0.9, 0.1), m.trunk, 0, 0.45, 0); const T = 7, L = [], S = [];
  for (let i = 0; i < T; i++) { const t = i / (T - 1), r = 1.12 - t * 0.82, y = 0.55 + t * 2.75, h = 0.95 - t * 0.2; L.push([skirt(r, h, 13, 0.24), 0, y, 0, 0, i * 0.7, 0]); if (snow) S.push([skirt(r * 0.86, h * 0.86, 13, 0.3), 0, y + h * 0.2, 0, 0, i * 0.7, 0]); }
  mesh(g, merge(L), m.pine); if (snow) flat(mesh(g, merge(S), m.snow)); return g;
}
export function hedge(p, x, z, w, snow = false, h = 0.62) {
  const m = mats(), at = []; const n = Math.round(w / 0.17); for (let i = 0; i < n * 3; i++) at.push([(rnd() - 0.5) * w, h * 0.38 + rnd() * h * 0.5, (rnd() - 0.5) * 0.4, rnd() * 6, 0.17 + rnd() * 0.09]);
  const g = group(p, x, 0, z); mesh(g, box(w, h * 0.86, 0.44), m.leaf2, 0, h * 0.43, 0); many(g, new THREE.IcosahedronGeometry(1, 1), m.leaf, at); if (snow) mesh(g, rbox(w + 0.12, 0.13, 0.56, 0.06), m.snow, 0, h + 0.09, 0); return g;
}
export function lamp(p, x, z, { snow = false } = {}) {
  const m = mats(), g = group(p, x, 0, z);
  mesh(g, cyl(0.13, 0.34, 0.09), m.frame, 0, 0.17, 0); mesh(g, cyl(0.045, 3.1), m.frame, 0, 1.75, 0); mesh(g, cyl(0.1, 0.07), m.frame, 0, 3.3, 0);
  flat(mesh(g, new THREE.SphereGeometry(0.2, 24, 18), m.warm, 0, 3.52, 0)); mesh(g, cyl(0.12, 0.05, 0.05), m.frame, 0, 3.74, 0); if (snow) mesh(g, new THREE.SphereGeometry(0.12, 16, 10), m.snow, 0, 3.77, 0).scale.y = 0.5;
  return g;
}
export function planter(p, x, z, snow) { const m = mats(), g = group(p, x, 0, z); mesh(g, rbox(0.62, 0.5, 0.62, 0.03), m.dark, 0, 0.25, 0); many(g, new THREE.IcosahedronGeometry(1, 2), m.leaf, [[0, 0.72, 0, 0, 0.34], [0.12, 0.62, 0.12, 1, 0.24], [-0.14, 0.62, 0.06, 2, 0.25]]); if (snow) mesh(g, new THREE.IcosahedronGeometry(0.27, 2), m.snow, 0, 0.88, 0).scale.y = 0.6; return g; }
export function bench(p, x, z, ry = 0) { const m = mats(), g = group(p, x, 0, z, ry), s = []; for (let i = 0; i < 4; i++) s.push([box(1.5, 0.04, 0.1), 0, 0.45, -0.18 + i * 0.12]); for (let i = 0; i < 3; i++) s.push([box(1.5, 0.1, 0.035), 0, 0.6 + i * 0.14, -0.26 - i * 0.03, -0.18]); mesh(g, merge(s), m.wood); for (const k of [-0.62, 0.62]) mesh(g, merge([[box(0.05, 0.45, 0.42), k, 0.22, 0], [box(0.05, 0.5, 0.05), k, 0.68, -0.28, -0.18]]), m.frame); return g; }
/* the map pin: a teardrop with a hole */
export function pin(s = 1, mat = mats().orange) {
  const g = new THREE.Group(), r = 0.36, c = 1, end = Math.PI / 2 + Math.asin(r / c), pts = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(0.012, 0.012)];
  for (let i = 0; i <= 34; i++) { const th = end * (1 - i / 34); pts.push(new THREE.Vector2(Math.max(0.0001, Math.sin(th) * r), c + Math.cos(th) * r)); }
  mesh(g, new THREE.LatheGeometry(pts, 48), mat); for (const k of [-1, 1]) flat(mesh(g, new THREE.SphereGeometry(r + 0.004, 32, 8, 0, Math.PI * 2, 0, 0.42), mats().white, 0, c, 0, k * Math.PI / 2)); g.scale.setScalar(s); return g;
}

/* ---------- a shop whose front window is its website ---------- */
export function shop(p, { x = 0, w = 5, h = 4.5, d = 3.8, walls = 'brick', name = '', tex, awning = [0x17171a, 0xf4f3f0], signBg = '#17171a', signFg = '#f6f3ec', font, spacing = 0, floor2 = false, snow = false, door = 1 }) {
  const m = mats(), g = group(p, x, 0, 0), wm = wall(walls);
  mesh(g, tiled(box(w, h, d), 0.5), wm, 0, h / 2, -d / 2);
  mesh(g, box(w + 0.02, 0.32, 0.08), m.stone, 0, 0.16, 0.03);
  // corner piers and the cornice
  for (const k of [-1, 1]) mesh(g, tiled(box(0.34, h, 0.14), 0.5), wm, k * (w / 2 - 0.17), h / 2, 0.06);
  mesh(g, merge([[box(w + 0.16, 0.16, 0.34), 0, h - 0.02, 0.06], [box(w + 0.28, 0.12, 0.46), 0, h + 0.12, 0.08], [box(w + 0.16, 0.14, d), 0, h + 0.05, -d / 2]]), m.stone);
  if (snow) mesh(g, rbox(w + 0.3, 0.2, d + 0.4, 0.09), m.snow, 0, h + 0.26, -d / 2 + 0.12);
  // window: a wide screen in a dark frame
  const ww = w - 2.18, wh = ww * 0.625, wx = -door * (w / 2 - 0.44 - ww / 2), wy = 0.5 + wh / 2 + 0.1;
  mesh(g, rbox(ww + 0.18, wh + 0.18, 0.12, 0.02), m.frame, wx, wy, 0.05); const scr = flat(mesh(g, new THREE.PlaneGeometry(ww, wh), screenMat(tex), wx, wy, 0.113)); mesh(g, box(ww + 0.34, 0.09, 0.26), m.stone, wx, wy - wh / 2 - 0.14, 0.12);
  // door
  const dx = door * (w / 2 - 0.92), dg = group(g, dx, 0, 0.03); mesh(dg, box(1.06, 2.36, 0.1), m.frame, 0, 1.18, 0); flat(mesh(dg, box(0.8, 1.72, 0.02), m.pane, 0, 1.36, 0.06)); mesh(dg, cyl(0.018, 0.5), m.alu, -door * 0.32, 1.2, 0.12); mesh(dg, box(1.2, 0.1, 0.5), m.stone, 0, 0.05, 0.2);
  // awning in strips with a short valance
  const ay = Math.max(wy + wh / 2 + 0.66, 2.95), n = Math.round((w - 0.5) / 0.36), sw = (w - 0.5) / n, A = awning.map((c) => std({ color: c, roughness: 0.85, side: THREE.DoubleSide })), L = [[], []];
  for (let i = 0; i < n; i++) { const X = -(w - 0.5) / 2 + sw * (i + 0.5); L[i % 2].push([box(sw, 0.03, 0.74), X, ay - 0.1, 0.4, 0.34], [box(sw, 0.17, 0.025), X, ay - 0.3, 0.75]); }
  L.forEach((l, i) => mesh(g, merge(l), A[i])); if (snow) mesh(g, rbox(w - 0.56, 0.07, 0.44, 0.03), m.snow, 0, ay + 0.0, 0.25, 0.34);
  const sy = ay + 0.4; if (name) sign(g, name, Math.min(w - 0.9, 3.7), 0.58, 0, sy, 0.13, { bg: signBg, fg: signFg, font, spacing });
  if (floor2) { const k = [-w * 0.29, 0, w * 0.29], y2 = sy + 1.24; mesh(g, merge(k.flatMap((X) => [[box(0.98, 1.36, 0.1), X, y2, 0.03]])), m.white); flat(mesh(g, merge(k.flatMap((X) => [[box(0.38, 0.56, 0.02), X - 0.21, y2 + 0.31, 0.09], [box(0.38, 0.56, 0.02), X + 0.21, y2 + 0.31, 0.09], [box(0.38, 0.56, 0.02), X - 0.21, y2 - 0.31, 0.09], [box(0.38, 0.56, 0.02), X + 0.21, y2 - 0.31, 0.09]])), m.pane)); mesh(g, merge(k.flatMap((X) => [[box(1.16, 0.1, 0.24), X, y2 - 0.74, 0.08], [box(1.12, 0.12, 0.14), X, y2 + 0.74, 0.06]])), m.stone); }
  return { g, screen: scr, window: V(x + wx, wy, 0.2), sign: V(x, sy, 0.3), door: V(x + dx, 1.7, 0.2), top: h };
}
/* string lights along an edge; every bulb belongs to one of three twinkling sets */
export function lightsOn(p, a, b, n, sag = 0.12) {
  const m = mats(), at = [[], [], []], pts = []; for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin((t * Math.max(1, Math.round(n / 7)) % 1) * Math.PI) * sag, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - s, a[2] + (b[2] - a[2]) * t]; pts.push(q); at[i % 3].push([q[0], q[1] - 0.06, q[2] + 0.02]); }
  flat(mesh(p, tube(pts, 0.01, n * 2, 5), m.ink)); return at.map((l, i) => many(p, new THREE.SphereGeometry(0.048, 10, 8), (i === 1 ? m.bulbO : m.bulb).clone(), l, false));
}

/* ---------- the detail garage ---------- */
export function garage(p, { x = 0, w = 8.4, h = 4.5, d = 5.6, snow = false }) {
  const m = mats(), g = group(p, x, 0, 0), wm = wall('cream'), ow = 4.9, oh = 3.05, ox = -w / 2 + 0.5 + ow / 2, t = 0.24;
  const W = (a, b, c, X, Y, Z) => mesh(g, tiled(box(a, b, c), 0.5), wm, X, Y, Z);
  W(w, h, t, 0, h / 2, -d); W(t, h, d, -w / 2 + t / 2, h / 2, -d / 2); W(t, h, d, w / 2 - t / 2, h / 2, -d / 2);
  W(0.5, h, t, -w / 2 + 0.25, h / 2, -t / 2); W(ow, h - oh, t, ox, oh + (h - oh) / 2, -t / 2); const rw = w - 0.5 - ow; W(rw, h, t, w / 2 - rw / 2, h / 2, -t / 2);
  mesh(g, box(w + 0.1, 0.18, d + 0.1), m.dark, 0, h + 0.05, -d / 2); mesh(g, merge([[box(w + 0.24, 0.3, 0.16), 0, h + 0.08, 0.03]]), m.ink); if (snow) mesh(g, rbox(w + 0.3, 0.2, d + 0.3, 0.09), m.snow, 0, h + 0.3, -d / 2);
  flat(mesh(g, box(w - 0.4, 0.04, d - 0.2), std({ color: 0x9fa1a5, roughness: 0.35 }), 0, 0.02, -d / 2));
  mesh(g, merge([[box(0.12, oh, 0.34), ox - ow / 2, oh / 2, -0.1], [box(0.12, oh, 0.34), ox + ow / 2, oh / 2, -0.1], [box(ow + 0.12, 0.14, 0.34), ox, oh, -0.1]]), m.ink);
  // rolled door, ceiling lights, shelves of bottles, a hose reel
  mesh(g, cyl(0.24, ow - 0.1), m.steel, ox, oh + 0.1, -0.5, 0, 0, Math.PI / 2);
  for (const k of [-1.35, 0, 1.35]) flat(mesh(g, box(0.16, 0.05, 3.6), m.warm, ox + k, h - 0.4, -d / 2));
  const lt = new THREE.PointLight(0xfff0d8, 26, 9, 1.9); lt.position.set(ox, 3.2, -2.2); g.add(lt);
  const shelf = group(g, ox, 0, -d + 0.45); mesh(shelf, merge([0.95, 1.55, 2.15].map((y) => [box(3.8, 0.05, 0.42), 0, y, 0]).concat([[box(0.05, 2.2, 0.42), -1.9, 1.1, 0], [box(0.05, 2.2, 0.42), 1.9, 1.1, 0]])), m.frame);
  const bott = [[], [], []]; for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) bott[(i * 7 + r) % 3].push([-1.68 + i * 0.28, 0.975 + r * 0.6 + 0.15, 0]); [m.orange, m.white, m.dark].forEach((mt, i) => many(shelf, merge([[cyl(0.075, 0.24, 0.07, 14)], [cyl(0.03, 0.08, 0.03, 10), 0, 0.15, 0]]), mt, bott[i]));
  const dx = ox + ow / 2 + 0.95; mesh(g, box(1.06, 2.36, 0.1), m.frame, dx, 1.18, 0.04); flat(mesh(g, box(0.82, 1.9, 0.02), m.pane, dx, 1.3, 0.1)); mesh(g, cyl(0.018, 0.5), m.alu, dx - 0.32, 1.2, 0.16);
  sign(g, 'AUTO DETAIL', 4.6, 0.74, ox, oh + 0.78, 0.09, { bg: '#17171a', font: '800 0.54em "Inter Tight", sans-serif', spacing: 0.05 });
  return { g, bay: V(x + ox, 1.2, 0) };
}

/* ---------- a sedan, lofted from cross-sections ---------- */
export function car({ paint = 0xb9bfc6 } = {}) {
  const m = mats(), g = new THREE.Group(), P = new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.72, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.25 });
  // x: rear -2.32 .. front 2.32
  const top = [[-2.32, 0.95], [-1.86, 1.02], [-1.2, 1.03], [0.0, 1.01], [0.9, 0.975], [1.5, 0.91], [1.95, 0.83], [2.32, 0.7]], bot = [[-2.32, 0.36], [-1.95, 0.24], [-1.4, 0.2], [0, 0.2], [1.4, 0.2], [1.95, 0.21], [2.32, 0.25]], wid = [[-2.32, 0.76], [-1.9, 0.88], [-1.3, 0.92], [0, 0.925], [1.3, 0.915], [1.9, 0.86], [2.32, 0.72]], E = 4.2;
  const at = (x) => { const a = lerp2(top, x), b = lerp2(bot, x); return { cy: (a + b) / 2, hh: (a - b) / 2, w: lerp2(wid, x) }; }, tuck = (ys) => 1 - 0.13 * Math.pow(clamp(ys), 2) - 0.1 * Math.pow(clamp(-ys), 2);
  const ring = (x, n = 56) => { const { cy, hh, w } = at(x), r = []; for (let j = 0; j < n; j++) { const th = j / n * Math.PI * 2, c = Math.cos(th), q = Math.sin(th), ys = Math.sign(q) * Math.pow(Math.abs(q), 2 / E), zs = Math.sign(c) * Math.pow(Math.abs(c), 2 / E); r.push([x, cy + hh * ys, w * zs * tuck(ys)]); } return r; };
  const skin = (x, y, o = 0.006) => { const { cy, hh, w } = at(x), ys = clamp((y - cy) / hh, -0.98, 0.98); return w * Math.pow(1 - Math.pow(Math.abs(ys), E), 1 / E) * tuck(ys) + o; };
  const xs = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * 2 - 1; xs.push(2.32 * Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.35))); } mesh(g, loft(xs.map((x) => ring(x))), P);
  // cabin: glass, then a painted roof and pillars laid over it
  const roof = [[-1.98, 0.99], [-1.45, 1.2], [-0.85, 1.4], [-0.2, 1.46], [0.35, 1.42], [0.95, 1.17], [1.38, 0.93]];
  const cab = (x, off = 0) => { const y = lerp2(roof, x) + off, base = 0.9, k = clamp((y - base) / 0.56), wb = 0.82 - 0.05 * Math.abs(x + 0.2), wt = wb - 0.24 * k; return { y, base, wb, wt }; };
  function lerp2(tb, x) { let i = 0; while (i < tb.length - 2 && x > tb[i + 1][0]) i++; const p = (k) => tb[clamp(k, 0, tb.length - 1)], a = p(i - 1)[1], b = p(i)[1], c = p(i + 1)[1], d = p(i + 2)[1], t = clamp((x - tb[i][0]) / (tb[i + 1][0] - tb[i][0])); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
  const cx = []; for (let i = 0; i <= 34; i++) cx.push(-1.96 + 3.32 * i / 34);
  mesh(g, loft(cx.map((x) => { const { y, base, wb, wt } = cab(x), r = [], cr = Math.min(0.13, (y - base) * 0.5); r.push([x, base, wb], [x, (base + y - cr) / 2, (wb + wt) / 2 + 0.012], [x, y - cr, wt + 0.01], [x, y - cr * 0.3, wt - 0.05], [x, y, wt - 0.15], [x, y + 0.012, 0], [x, y, -wt + 0.15], [x, y - cr * 0.3, -wt + 0.05], [x, y - cr, -wt - 0.01], [x, (base + y - cr) / 2, -(wb + wt) / 2 - 0.012], [x, base, -wb]); return r; })), m.glass);
  const rx = cx.filter((x) => x > -1.22 && x < 0.42), rf = rx.map((x) => { const { y, wt } = cab(x, 0.014); return [[x, y - 0.12, wt + 0.018], [x, y - 0.035, wt - 0.035], [x, y, wt - 0.15], [x, y + 0.014, 0], [x, y, -wt + 0.15], [x, y - 0.035, -wt + 0.035], [x, y - 0.12, -wt - 0.018], [x, y - 0.03, 0]]; }); mesh(g, loft(rf), P);
  for (const k of [-1, 1]) {
    const edge = (a, b, n = 8) => { const r = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, q = cab(x); r.push([x, q.y - Math.min(0.12, (q.y - q.base) * 0.5) + 0.01, k * (q.wt + 0.012)]); } return r; };
    mesh(g, tube(edge(0.36, 1.34), 0.027, 18), P); mesh(g, tube(edge(-1.16, -1.92), 0.036, 18), P);
    const bp = cab(-0.38); mesh(g, tube([[-0.38, 0.93, k * (bp.wb + 0.004)], [-0.4, 1.32, k * (bp.wt + 0.03)]], 0.03, 8), m.ink);
    flat(mesh(g, tube([[1.18, 0.955, k * 0.79], [0.2, 0.985, k * 0.835], [-0.9, 1.0, k * 0.83], [-1.7, 1.0, k * 0.77]], 0.012, 30, 6), m.alu));
    // wheels in dark arches
    for (const X of [-1.42, 1.42]) {
      mesh(g, cyl(0.385, 0.14, 0.385, 48), m.ink, X, 0.355, k * 0.856, Math.PI / 2);
      const wh = group(g, X, 0.34, k * 0.86); wh.rotation.y = k < 0 ? Math.PI : 0;
      mesh(wh, new THREE.LatheGeometry([[0.26, -0.1], [0.31, -0.105], [0.336, -0.08], [0.34, 0], [0.336, 0.075], [0.312, 0.1], [0.27, 0.094]].map((q) => new THREE.Vector2(...q)), 44), m.rubber, 0, 0, 0, Math.PI / 2);
      mesh(wh, new THREE.LatheGeometry([[0.274, 0.092], [0.262, 0.102], [0.25, 0.06], [0.24, -0.06]].map((q) => new THREE.Vector2(...q)), 44), m.alu, 0, 0, 0, Math.PI / 2);
      flat(mesh(wh, new THREE.CircleGeometry(0.25, 36), m.ink, 0, 0, 0.012)); const sp = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + (i % 2 ? 0.16 : -0.16) ; sp.push([box(0.23, 0.026, 0.03), Math.cos(a) * 0.137, Math.sin(a) * 0.137, 0.066, 0, 0, a]); } sp.push([cyl(0.05, 0.05, 0.045, 20), 0, 0, 0.07, Math.PI / 2]); mesh(wh, merge(sp), m.alu);
      flat(mesh(wh, box(0.07, 0.17, 0.03), m.orange, -0.15, 0.06, 0.03));
    }
    // door seams, handles, mirror, sill, lamps: all laid on the skin
    const on = (pts, r, mt, o = 0.002) => { const q = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 9; j++) { const u = j / 8, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; if (j || !i) q.push([x, y, k * skin(x, y, o)]); } flat(mesh(g, tube(q, r, q.length * 3, 6), mt)); };
    on([[0.74, 0.94], [0.79, 0.62], [0.75, 0.28]], 0.005, m.ink); on([[-0.38, 0.95], [-0.38, 0.6], [-0.38, 0.28]], 0.005, m.ink); on([[-1.2, 0.95], [-1.02, 0.72], [-0.98, 0.48]], 0.005, m.ink);
    for (const X of [-0.14, -0.86]) mesh(g, rbox(0.2, 0.026, 0.026, 0.011), P, X, 0.83, k * (skin(X, 0.83) + 0.008));
    mesh(g, rbox(0.17, 0.115, 0.17, 0.045), P, 0.9, 1.045, k * 0.93); mesh(g, box(0.05, 0.03, 0.14), m.ink, 0.92, 0.995, k * 0.85); mesh(g, rbox(2.06, 0.07, 0.05, 0.02), m.ink, 0, 0.245, k * 0.845);
    on([[1.98, 0.71], [2.31, 0.62]], 0.02, new THREE.MeshBasicMaterial({ color: 0xf6fbff }), 0.004); flat(mesh(g, tube([[2.322, 0.61, k * 0.66], [2.326, 0.6, k * 0.34]], 0.017, 8), new THREE.MeshBasicMaterial({ color: 0xf6fbff }))); on([[-2.08, 0.86], [-2.31, 0.84]], 0.02, new THREE.MeshBasicMaterial({ color: 0xd32a1c }), 0.004); flat(mesh(g, tube([[-2.325, 0.85, k * 0.6], [-2.33, 0.85, 0]], 0.014, 8), new THREE.MeshBasicMaterial({ color: 0xd32a1c })));
  }
  mesh(g, rbox(0.05, 0.13, 1.06, 0.022), m.ink, 2.31, 0.4, 0); mesh(g, box(0.02, 0.11, 0.32), m.white, -2.33, 0.58, 0);
  return { g, paint: P };
}

/* ---------- a house with a porch ---------- */
export function house(p, { x = 0, z = 0, snow = false }) {
  const m = mats(), g = group(p, x, 0, z), w = 7, h = 3, d = 5, sd = wall('siding'), sh = wall('shingle'), tri = (W, H, D) => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(0, H); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }); };
  mesh(g, tiled(box(w, h, d), 0.42), sd, 0, h / 2 + 0.2, -d / 2); mesh(g, box(w + 0.1, 0.22, d + 0.1), m.stone, 0, 0.11, -d / 2);
  const slab = (W, L, a, X, Y, Z, mt, t = 0.12) => mesh(g, tiled(box(W, t, L), 0.5), mt, X, Y, Z, a);
  const rh = 1.95, ang = Math.atan2(rh, d / 2 + 0.35), L = Math.hypot(rh, d / 2 + 0.35); for (const k of [-1, 1]) { slab(w + 0.7, L, k * ang, 0, h + 0.2 + rh / 2 - 0.05, -d / 2 + k * (d / 4 + 0.17), sh); if (snow) slab(w + 0.6, L * 0.97, k * ang, 0, h + 0.33 + rh / 2, -d / 2 + k * (d / 4 + 0.15), m.snow, 0.14); }
  mesh(g, tri(d, rh - 0.12, w), sd, -w / 2, h + 0.2, -d / 2, 0, Math.PI / 2);
  // front gable over the porch
  const gw = 3.1, gh = 1.15, gx = -1.35; mesh(g, tri(gw, gh, 1.8), sd, gx, h + 0.22, -0.9); for (const k of [-1, 1]) { const a = Math.atan2(gh, gw / 2 + 0.2), l = Math.hypot(gh, gw / 2 + 0.2); mesh(g, box(l, 0.11, 2.3), sh, gx + k * (gw / 4 + 0.08), h + 0.22 + gh / 2 + 0.02, -0.05, 0, 0, -k * a); if (snow) mesh(g, box(l * 0.97, 0.13, 2.26), m.snow, gx + k * (gw / 4 + 0.08), h + 0.34 + gh / 2 + 0.02, -0.05, 0, 0, -k * a); }
  mesh(g, box(gw + 0.2, 0.18, 1.3), m.white, gx, h + 0.14, 0.62); mesh(g, box(gw + 0.2, 0.2, 1.5), m.stone, gx, 0.1, 0.7); mesh(g, box(1.6, 0.1, 0.4), m.stone, gx, 0.05, 1.6); for (const k of [-1, 1]) mesh(g, box(0.18, h - 0.1, 0.18), m.white, gx + k * (gw / 2 - 0.08), h / 2 + 0.1, 1.15);
  mesh(g, box(1.06, 2.2, 0.08), m.white, gx, 1.3, 0.02); mesh(g, box(0.9, 2.04, 0.08), m.orange, gx, 1.24, 0.05); mesh(g, new THREE.SphereGeometry(0.035, 12, 10), m.alu, gx + 0.34, 1.2, 0.12);
  const win = (X, Y, W, H, Z = 0.02) => { mesh(g, box(W + 0.2, H + 0.2, 0.08), m.white, X, Y, Z); flat(mesh(g, box(W, H, 0.02), m.pane, X, Y, Z + 0.05)); mesh(g, box(0.05, H, 0.04), m.white, X, Y, Z + 0.055); mesh(g, box(W, 0.05, 0.04), m.white, X, Y, Z + 0.055); for (const k of [-1, 1]) mesh(g, box(0.3, H + 0.12, 0.05), m.dark, X + k * (W / 2 + 0.28), Y, Z + 0.02); }; win(1.65, 1.75, 1.5, 1.35);
  mesh(g, tiled(box(0.62, 1.5, 0.62), 0.5), wall('brick'), 2.3, h + 1.75, -d / 2 - 0.5); if (snow) mesh(g, rbox(0.7, 0.14, 0.7, 0.06), m.snow, 2.3, h + 2.56, -d / 2 - 0.5);
  return { g };
}
export function mower(color = 0x2f7d3b) {
  const m = mats(), g = new THREE.Group(), P = std({ color, roughness: 0.38, metalness: 0.15 });
  mesh(g, rbox(0.92, 0.2, 0.62, 0.09, 5), P, 0, 0.25, 0); mesh(g, cyl(0.24, 0.1, 0.2), m.dark, 0.04, 0.4, 0); mesh(g, rbox(0.34, 0.2, 0.34, 0.06), m.ink, 0.04, 0.52, 0); mesh(g, cyl(0.13, 0.05), m.steel, 0.04, 0.645, 0); mesh(g, cyl(0.04, 0.12), m.steel, 0.26, 0.5, 0.15);
  for (const X of [-0.37, 0.37]) for (const k of [-1, 1]) { mesh(g, cyl(X < 0 ? 0.17 : 0.13, 0.08), m.rubber, X, X < 0 ? 0.17 : 0.13, k * 0.36, Math.PI / 2); mesh(g, cyl(0.07, 0.09), m.white, X, X < 0 ? 0.17 : 0.13, k * 0.365, Math.PI / 2); }
  for (const k of [-1, 1]) mesh(g, tube([[-0.34, 0.3, k * 0.25], [-0.8, 0.72, k * 0.25], [-1.25, 1.06, k * 0.25]], 0.017, 14), m.ink); mesh(g, cyl(0.024, 0.54), m.rubber, -1.25, 1.06, 0, Math.PI / 2); mesh(g, rbox(0.5, 0.36, 0.46, 0.1, 5), m.dark, -0.66, 0.4, 0, 0, 0, 0.18);
  return { g };
}
export function signpost(p, x, z, names) {
  const m = mats(), g = group(p, x, 0, z); mesh(g, cyl(0.06, 2.7), m.darkwood, 0, 1.35, 0); names.forEach((n, i) => { const s = sign(g, n, 1.55, 0.34, i % 2 ? -0.32 : 0.32, 2.42 - i * 0.44, 0.08, { bg: '#f4f3f0', fg: '#17171a', font: '700 0.56em "Inter Tight", sans-serif' }); s.rotation.y = i % 2 ? 0.14 : -0.12; }); return g;
}

/* ---------- the sports field ---------- */
export function goalpost(p, x, z) { const m = mats(), y = std({ color: 0xf1c232, roughness: 0.45 }), g = group(p, x, 0, z); mesh(g, tube([[0, 0, -0.9], [0, 1.6, -0.9], [0, 2.4, -0.5], [0, 2.6, 0]], 0.09, 24), y); mesh(g, cyl(0.07, 4.4), y, 0, 2.6, 0, 0, 0, Math.PI / 2); for (const k of [-1, 1]) mesh(g, cyl(0.06, 4.4), y, k * 2.2, 4.8, 0); mesh(g, cyl(0.2, 1.5), m.dark, 0, 0.75, -0.9); return g; }
export function floodlight(p, x, z, ry = 0) {
  const m = mats(), g = group(p, x, 0, z, ry); mesh(g, cyl(0.13, 7.2, 0.09), m.steel, 0, 3.6, 0); const h = group(g, 0, 7.3, 0.05); h.rotation.x = 0.28; mesh(h, merge([[box(2.5, 0.07, 0.08), 0, 0.34, 0], [box(2.5, 0.07, 0.08), 0, -0.34, 0], [box(0.07, 1, 0.08), -0.5, 0, 0], [box(0.07, 1, 0.08), 0.5, 0, 0]]), m.steel);
  const at = []; for (let i = 0; i < 4; i++) for (const k of [-0.34, 0.34]) at.push([-0.93 + i * 0.62, k, 0.12, 0, 1, Math.PI / 2]); many(h, cyl(0.17, 0.22, 0.24), m.dark, at); flat(many(h, cyl(0.21, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff }), at.map((q) => [q[0], q[1], 0.235, 0, 1, Math.PI / 2]), false)); return g;
}
export function photoCam(p, x, z, ry = 0, s = 1) {
  const m = mats(), g = group(p, x, 0, z, ry); g.scale.setScalar(s); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; mesh(g, tube([[Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [Math.cos(a) * 0.05, 1.25, Math.sin(a) * 0.05]], 0.024, 6), m.ink); } mesh(g, cyl(0.06, 0.24), m.frame, 0, 1.32, 0);
  const b = group(g, 0, 1.6, 0); mesh(b, rbox(0.36, 0.28, 0.19, 0.04), m.ink); mesh(b, rbox(0.15, 0.1, 0.15, 0.03), m.ink, 0, 0.17, 0); mesh(b, cyl(0.095, 0.26), m.ink, 0, 0, 0.2, Math.PI / 2); mesh(b, cyl(0.12, 0.34, 0.135), m.white, 0, 0, 0.48, Math.PI / 2); mesh(b, cyl(0.15, 0.13), m.ink, 0, 0, 0.7, Math.PI / 2); flat(mesh(b, new THREE.CircleGeometry(0.125, 30), m.glass, 0, 0, 0.768)); flat(mesh(b, new THREE.TorusGeometry(0.137, 0.007, 8, 40), m.orange, 0, 0, 0.6)); return { g, head: b };
}

/* ---------- small props for the builder and the service pictures ---------- */
export function bubble(tex, s = 1) { const m = mats(), g = new THREE.Group(), b = group(g, 0, 0.62, 0); mesh(b, rbox(1.5, 0.92, 0.2, 0.09, 5), m.ink); const t = new THREE.Shape(); t.moveTo(-0.45, -0.42); t.lineTo(-0.1, -0.42); t.lineTo(-0.5, -0.74); t.closePath(); mesh(b, new THREE.ExtrudeGeometry(t, { depth: 0.13, bevelThickness: 0.02, bevelSize: 0.02 }), m.ink, 0, 0, -0.065); flat(mesh(b, roundPlane(1.38, 0.8, 0.06), screenMat(tex), 0, 0, 0.103)); g.scale.setScalar(s); return g; }
export function calendar(tex, s = 1) { const m = mats(), g = new THREE.Group(), b = group(g, 0, 0.03, 0); b.rotation.x = -0.22; mesh(b, rbox(1.12, 1.16, 0.07, 0.03), m.white, 0, 0.6, 0); flat(mesh(b, new THREE.PlaneGeometry(1.06, 1.08), screenMat(tex), 0, 0.59, 0.037)); mesh(b, box(1.12, 1.1, 0.03), m.dark, 0, 0.56, -0.28, -0.5); const r = []; for (let i = 0; i < 9; i++) r.push([new THREE.TorusGeometry(0.045, 0.011, 8, 20), -0.44 + i * 0.11, 1.18, 0, 0, Math.PI / 2, 0]); mesh(b, merge(r), m.alu); g.scale.setScalar(s); return g; }
export function bars(s = 1) { const m = mats(), g = new THREE.Group(); mesh(g, rbox(1.5, 0.06, 0.5, 0.025), m.white, 0, 0.03, 0); const b = [0.34, 0.52, 0.46, 0.74, 1].map((h, i) => { const q = mesh(g, rbox(0.19, h, 0.19, 0.02), i === 4 ? m.orange : m.dark, -0.54 + i * 0.27, 0.06 + h / 2, 0); q.userData.h = h; return q; }); g.scale.setScalar(s); g.userData.bars = b; return g; }
export function cards(front, back, s = 1) { const m = mats(), g = new THREE.Group(), c = (t, x, y, z, rx, ry, rz) => { const q = group(g, x, y, z); q.rotation.set(rx, ry, rz); mesh(q, rbox(1.05, 0.6, 0.022, 0.006), m.white); flat(mesh(q, new THREE.PlaneGeometry(1.045, 0.595), screenMat(t), 0, 0, 0.0125)); return q; }; for (let i = 0; i < 6; i++) c(back, 0.98 + (i % 2) * 0.015, 0.014 + i * 0.024, 0.2, -Math.PI / 2, 0, -0.32 + i * 0.012); c(front, -0.12, 0.31, -0.02, -0.16, 0.16, 0); mesh(g, rbox(0.7, 0.05, 0.16, 0.02), m.wood, -0.12, 0.025, 0.02, 0, 0.16, 0); g.scale.setScalar(s); return g; }
export function crt(tex) { const m = mats(), beige = std({ color: 0xcfc6b0, roughness: 0.7 }), g = new THREE.Group(); mesh(g, rbox(1.5, 1.24, 0.42, 0.06, 4), beige, 0, 0.92, 0.2); mesh(g, rbox(1.2, 1.0, 0.8, 0.14, 4), beige, 0, 0.92, -0.3); mesh(g, cyl(0.42, 0.1, 0.34), beige, 0, 0.17, 0); mesh(g, rbox(0.9, 0.1, 0.8, 0.04), beige, 0, 0.06, 0); mesh(g, rbox(1.24, 0.94, 0.05, 0.05), m.dark, 0, 0.98, 0.4); flat(mesh(g, roundPlane(1.14, 0.84, 0.05), screenMat(tex), 0, 0.98, 0.43)); mesh(g, box(0.09, 0.04, 0.02), m.dark, 0.56, 0.4, 0.415); return g; }
export function barberChair() {
  const m = mats(), g = new THREE.Group(), L = std({ color: 0x7c2f1f, roughness: 0.42 }); mesh(g, cyl(0.42, 0.06, 0.4, 44), m.alu, 0, 0.03, 0); mesh(g, cyl(0.09, 0.44), m.alu, 0, 0.27, 0); mesh(g, rbox(0.66, 0.1, 0.6, 0.03), m.frame, 0, 0.5, 0); mesh(g, rbox(0.62, 0.17, 0.62, 0.07, 5), L, 0, 0.62, 0.03);
  const b = group(g, 0, 0.7, -0.27); b.rotation.x = -0.2; mesh(b, rbox(0.6, 0.76, 0.15, 0.07, 5), L, 0, 0.4, 0); mesh(b, rbox(0.36, 0.2, 0.11, 0.05, 5), L, 0, 0.93, 0.02); mesh(b, box(0.05, 0.2, 0.03), m.alu, 0, 0.8, -0.03); for (let i = 0; i < 3; i++) flat(mesh(b, box(0.5, 0.008, 0.01), m.darkwood, 0, 0.22 + i * 0.18, 0.076));
  for (const k of [-1, 1]) { mesh(g, rbox(0.1, 0.08, 0.52, 0.035, 4), L, k * 0.38, 0.9, 0.02); mesh(g, tube([[k * 0.38, 0.86, 0.22], [k * 0.38, 0.62, 0.2], [k * 0.33, 0.52, 0.1]], 0.024, 12), m.alu); mesh(g, tube([[k * 0.24, 0.5, 0.26], [k * 0.22, 0.32, 0.46], [k * 0.2, 0.2, 0.6]], 0.02, 12), m.alu); } mesh(g, rbox(0.52, 0.04, 0.24, 0.015), m.alu, 0, 0.19, 0.66, 0.28); return { g };
}
export function cake() {
  const m = mats(), g = new THREE.Group(), sponge = std({ color: 0xc88f52, roughness: 0.95 }), ice = std({ color: 0xfbf4e8, roughness: 0.55 }), berry = std({ color: 0xb3202c, roughness: 0.32 }), lathe = (pts, mt, y = 0) => mesh(g, new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), 64), mt, 0, y, 0);
  lathe([[0, 0], [0.34, 0], [0.33, 0.03], [0.08, 0.07], [0.06, 0.3], [0.14, 0.36], [0.72, 0.38], [0.74, 0.41], [0.72, 0.43], [0, 0.43]], m.white); for (let i = 0; i < 3; i++) { mesh(g, cyl(0.56, 0.155, 0.56, 64), sponge, 0, 0.52 + i * 0.2, 0); lathe([[0, 0], [0.575, 0], [0.6, 0.025], [0.575, 0.05], [0, 0.05]], ice, 0.595 + i * 0.2); }
  const top = [], n = 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; top.push([Math.cos(a) * 0.44, 1.07, Math.sin(a) * 0.44]); } many(g, merge([[new THREE.SphereGeometry(0.09, 18, 14), 0, 0, 0], [new THREE.ConeGeometry(0.055, 0.1, 18), 0, 0.08, 0]]), ice, top); many(g, new THREE.SphereGeometry(0.058, 18, 14), berry, top.map(([a, b, c]) => [a, b + 0.13, c])); return { g };
}
