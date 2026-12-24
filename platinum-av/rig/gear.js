/* Platinum A.V.: stage gear and furniture for the venues and the setup builder. 1 unit = 1 metre, floor at y = 0, facing +z.
   Every maker returns { g, live?(t, ctx) }. ctx: { color, power, screen }. No maker's name or logo appears on any model. */
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import * as K from './models.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = o => new THREE.MeshStandardMaterial(o);
const basic = o => new THREE.MeshBasicMaterial(o);
let X = null;
export function mats() {
  if (X) return X;
  const m = K.materials();
  X = { ...m,
    skirt: std({ color: 0x0f0f11, roughness: 0.95 }), top: std({ color: 0x232327, roughness: 0.62 }),
    alu: std({ color: 0xc3c6ca, roughness: 0.34, metalness: 0.9 }), cloth: std({ color: 0xf3f0ea, roughness: 0.92 }),
    gold: std({ color: 0xc9a45c, roughness: 0.38, metalness: 0.75 }), wood: std({ color: 0x8a5f3c, roughness: 0.6 }), darkwood: std({ color: 0x4b3222, roughness: 0.62 }),
    seat: std({ color: 0x2b2c31, roughness: 0.8 }), leaf: std({ color: 0x4d6a4a, roughness: 0.9 }), bloom: std({ color: 0xe9d3cf, roughness: 0.9 }),
    person: std({ color: 0x08080a, roughness: 1, envMapIntensity: 0.25 }), brass: std({ color: 0xd6a63e, roughness: 0.28, metalness: 0.95, side: THREE.DoubleSide }),
    shell: std({ color: 0xa3151a, roughness: 0.3, metalness: 0.2 }), white: std({ color: 0xf1f1f2, roughness: 0.5 }),
  };
  return X;
}

/* ---------- helpers ---------- */
export const mesh = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m;
};
const flat = m => { m.castShadow = false; return m; };
export const group = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p?.add(g); return g; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const rbox = (w, h, d, r = 0.02, s = 2) => new RoundedBoxGeometry(w, h, d, s, r);
const cyl = (r, h, r2 = r, s = 28, open = false) => new THREE.CylinderGeometry(r2, r, h, s, 1, open);
/* several shapes as one: positions and normals only */
export function merge(list) {
  const P = [], N = [];
  for (const [geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of list) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
    P.push(g.attributes.position.array); N.push(g.attributes.normal.array);
  }
  const cat = a => { const o = new Float32Array(a.reduce((n, k) => n + k.length, 0)); let i = 0; for (const k of a) { o.set(k, i); i += k.length; } return o; };
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(cat(P), 3)); out.setAttribute('normal', new THREE.BufferAttribute(cat(N), 3)); return out;
}
export function many(parent, geo, mat, at, shadow = true) {
  const im = new THREE.InstancedMesh(geo, mat, at.length), o = new THREE.Object3D();
  at.forEach(([x, y, z, ry = 0, s = 1, rx = 0, rz = 0], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = im.receiveShadow = shadow; im.computeBoundingSphere(); parent.add(im); return im;
}

/* ---------- the picture on every screen ---------- */
const A = 'M307 0H403L710.2 480H580L351 122.2L122 480H0Z', W = 'M512 0H638L869 361L1100 0H1206L898.8 480H819.2Z';
const S = 'M-104 299C-52 262 34 241 118 242C246 243 330 321 480 320C552 319.5 612 311 664 299C604 341 522 364 438 362C316 359 236 284 98 277C22 273 -42 281 -104 299Z';
let paths = null;
function mark(x, cx, cy, w, a = '#fff', v = '#e3221f', s = '#c3c7cc', gap = '#0b0b0d') {
  paths ||= [new Path2D(A), new Path2D(W), new Path2D(S)];
  const k = w / 1318; x.save(); x.translate(cx - 551 * k, cy - 240 * k); x.scale(k, k);
  x.fillStyle = a; x.fill(paths[0]); x.fillStyle = v; x.fill(paths[1]); x.lineWidth = 20; x.strokeStyle = gap; x.stroke(paths[2]); x.fillStyle = s; x.fill(paths[2]); x.restore();
}
const word = (x, s, px, py, size, color, weight = 800) => { x.fillStyle = color; x.font = `${weight} ${size}px Archivo, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, px, py); };
const PICTURES = {
  live(x, w, h, t) {
    x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, w, h);
    const n = 64, s = w / n;
    for (let i = 0; i < n; i++) { const a = Math.abs(Math.sin(i * 0.42 + t * 1.9) * 0.5 + Math.sin(i * 0.17 - t * 1.3) * 0.35 + Math.sin(i * 0.93 + t * 2.9) * 0.15), y = (0.08 + a * 0.92) * h * 0.46; x.fillStyle = i % 3 ? 'rgba(200,20,26,.5)' : 'rgba(227,34,31,.85)'; x.fillRect(i * s + s * 0.24, h / 2 - y, s * 0.52, y * 2); }
    x.fillStyle = 'rgba(11,11,13,.5)'; x.fillRect(0, h * 0.25, w, h * 0.5);
  },
  reception(x, w, h, t) {
    const l = x.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#f8f1e6'); l.addColorStop(1, '#ecd9c0'); x.fillStyle = l; x.fillRect(0, 0, w, h);
    x.lineWidth = h * 0.022; x.strokeStyle = '#b98d3f'; const r = h * 0.15, d = r * 0.62 + Math.sin(t * 0.8) * r * 0.05;
    for (const k of [-1, 1]) { x.beginPath(); x.arc(w / 2 + k * d, h * 0.4, r, 0, 7); x.stroke(); }
    word(x, 'Welcome to our reception', w / 2, h * 0.73, h * 0.085, '#4a3a22', 600);
  },
  meeting(x, w, h, t) {
    x.fillStyle = '#f7f7f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#cf151b'; x.fillRect(0, 0, w * 0.018, h);
    x.textAlign = 'left'; x.fillStyle = '#121214'; x.font = `850 ${h * 0.12}px Archivo, sans-serif`; x.textBaseline = 'middle'; x.fillText('Annual meeting', w * 0.08, h * 0.2);
    for (let i = 0; i < 7; i++) { const v = (0.24 + i * 0.075) * (0.96 + 0.04 * Math.sin(t * 1.4 + i)); x.fillStyle = i === 6 ? '#cf151b' : '#2a2a2e'; x.fillRect(w * (0.08 + i * 0.12), h * (0.9 - v * 0.75), w * 0.08, h * v * 0.75); }
  },
  service(x, w, h, t) {
    const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#22384f'); l.addColorStop(0.6, '#b8694a'); l.addColorStop(1, '#f0bf7f'); x.fillStyle = l; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1c2430'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo(w * i / 40, h * (0.8 - 0.07 * Math.sin(i * 0.5) - 0.04 * Math.sin(i * 1.13))); x.lineTo(w, h); x.fill();
    word(x, 'Welcome', w / 2, h * 0.42, h * 0.17, '#fff', 700);
  },
};
/* one canvas for a whole scene: the logo between venues, the venue's own picture while you stand in it */
export function screenPicture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const x = c.getContext('2d', { alpha: false }), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  let last = -9;
  return { tex, paint(t, mode = 'live', k = 1) {
    if (Math.abs(t - last) < 1 / 24) return; last = t;
    PICTURES.live(x, 1024, 576, t); mark(x, 512, 288, 560);
    if (mode !== 'live' && k > 0.01) { x.globalAlpha = k; PICTURES[mode](x, 1024, 576, t); x.globalAlpha = 1; }
    tex.needsUpdate = true;
  } };
}

/* ---------- light in the air ---------- */
const beamMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { hue: { value: new THREE.Color(0xffffff) }, power: { value: 1 } },
  vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vE; void main(){ vY = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vE = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 hue; uniform float power; varying float vY; varying vec3 vN; varying vec3 vE; void main(){ float e = pow(abs(dot(vN, vE)), 2.2); float f = pow(1.0 - vY, 1.5); gl_FragColor = vec4(hue * e * f * power, e * f * power); }' });
function beamGeo(len, r0, r1) { const g = new THREE.CylinderGeometry(r1, r0, len, 40, 1, true); g.translate(0, len / 2, 0); return g; }   // from the lamp (uv.y 0) outward

/* ---------- the gear ---------- */
export function truss(parent, a, b, s = 0.29) {
  const m = mats(), d = b.clone().sub(a), L = d.length(), g = group(parent); g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  const h = s / 2, n = Math.max(2, Math.round(L / 0.42)), st = L / n, parts = [];
  for (const [x, z] of [[-h, -h], [h, -h], [h, h], [-h, h]]) parts.push([cyl(0.025, L, 0.025, 8), x, L / 2, z]);
  const dl = Math.hypot(st, s), an = Math.atan2(s, st);
  for (let i = 0; i < n; i++) { const y = (i + 0.5) * st, k = i % 2 ? 1 : -1; for (const q of [-h, h]) { parts.push([cyl(0.012, dl, 0.012, 6), 0, y, q, 0, 0, k * an]); parts.push([cyl(0.012, dl, 0.012, 6), q, y, 0, k * an, 0, 0]); } }
  mesh(g, merge(parts), m.alu); return g;
}
export function mover({ hung = false } = {}) {
  const m = mats(), g = group(null), b = group(g); if (hung) b.rotation.x = Math.PI;
  mesh(b, rbox(0.34, 0.12, 0.3, 0.03), m.black, 0, 0.07, 0); const yoke = group(b, 0, 0.13, 0);
  for (const s of [-1, 1]) mesh(yoke, rbox(0.045, 0.3, 0.14, 0.02), m.black, s * 0.16, 0.16, 0);
  const head = group(yoke, 0, 0.27, 0); mesh(head, cyl(0.1, 0.3, 0.125, 28), m.black, 0, 0.03, 0); mesh(head, new THREE.TorusGeometry(0.115, 0.012, 8, 32), m.alu, 0, 0.18, 0, Math.PI / 2);
  const lens = flat(mesh(head, new THREE.CircleGeometry(0.105, 28), basic({ color: 0xffffff, toneMapped: false }), 0, 0.186, 0, -Math.PI / 2));
  const beam = new THREE.Mesh(beamGeo(7.5, 0.1, 0.85), beamMat()); beam.position.y = 0.19; beam.renderOrder = 5; beam.raycast = () => {}; head.add(beam);
  const seed = Math.random() * 6; const white = new THREE.Color(0xffffff);
  return { g, live(t, c, i = 0) { yoke.rotation.y = Math.sin(t * 0.5 + i * 0.9) * 0.7; head.rotation.x = (hung ? -0.42 : 0.5) + Math.sin(t * 0.7 + i * 0.8) * 0.34; head.rotation.z = Math.sin(t * 0.43 + i * 1.3) * 0.3;
    beam.material.uniforms.hue.value.copy(i % 2 ? white : c.color); beam.material.uniforms.power.value = 0.62 * c.power; lens.material.color.copy(i % 2 ? white : c.color).multiplyScalar(0.25 + c.power * 0.75); }, seed };
}
export function lineArray(n = 7) {
  const m = mats(), g = group(null); let y = 0, z = 0, a = 0;
  mesh(g, rbox(0.98, 0.06, 0.5, 0.01), m.alu, 0, 0.05, 0);
  for (let i = 0; i < n; i++) {
    a = i * i * 0.0105; const c = group(g, 0, y - 0.16, z); c.rotation.x = a; mesh(c, rbox(0.96, 0.27, 0.46, 0.015), m.black); mesh(c, rbox(0.92, 0.23, 0.02, 0.006), m.deck, 0, 0, 0.23);
    flat(mesh(c, box(0.2, 0.2, 0.012), m.slot, 0, 0, 0.242)); for (const s of [-1, 1]) flat(mesh(c, cyl(0.085, 0.01), m.cone, s * 0.28, 0, 0.24, Math.PI / 2));
    y -= 0.29 * Math.cos(a); z -= 0.29 * Math.sin(a) * 0.9;
  }
  return { g };
}
export function sub() {
  const m = mats(), g = group(null); mesh(g, rbox(0.72, 0.64, 0.74, 0.02), m.black, 0, 0.34, 0); flat(mesh(g, rbox(0.67, 0.59, 0.02, 0.01), m.deck, 0, 0.34, 0.37));
  flat(mesh(g, new THREE.TorusGeometry(0.23, 0.012, 10, 48), m.alu, 0, 0.34, 0.386)); const c = flat(mesh(g, new THREE.SphereGeometry(0.3, 32, 10, 0, 7, 0, 0.8), m.cone, 0, 0.34, 0.18, Math.PI / 2));
  return { g, live(t) { c.position.z = 0.18 + Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.9)), 6) * 0.018; } };
}
export function wedge() {
  const m = mats(), g = group(null), s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.24, 0); s.lineTo(0.12, 0.34); s.lineTo(-0.12, 0.34); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }); geo.translate(0, 0, -0.3); mesh(g, geo, m.black, 0, 0.012, 0, 0, Math.PI / 2);
  const f = group(g, 0, 0.18, -0.185); f.rotation.x = 0.34; flat(mesh(f, cyl(0.12, 0.012), m.cone, -0.1, 0, 0, Math.PI / 2)); flat(mesh(f, box(0.15, 0.1, 0.012), m.slot, 0.15, 0, 0)); return { g };
}
export function micStand() {
  const m = mats(), g = group(null); mesh(g, cyl(0.15, 0.02, 0.145, 36), m.black, 0, 0.01, 0); mesh(g, cyl(0.011, 1.45, 0.009, 12), m.black, 0, 0.74, 0);
  const h = group(g, 0, 1.47, 0.02); h.rotation.x = -0.75; mesh(h, cyl(0.017, 0.2, 0.023, 18), m.black, 0, 0, 0); mesh(h, new THREE.SphereGeometry(0.033, 20, 14), m.alu, 0, 0.12, 0); mesh(h, new THREE.TorusGeometry(0.025, 0.004, 8, 24), m.red, 0, 0.092, 0, Math.PI / 2); return { g };
}
const panel = (g, tex, w, h, y, z) => { const p = flat(mesh(g, new THREE.PlaneGeometry(w, h), basic({ map: tex, toneMapped: false }), 0, y, z)); p.receiveShadow = false; return p; };
export function ledWall(tex, w = 4.8, foot = 0.35) {
  const m = mats(), g = group(null), h = w * 9 / 16, y = foot + h / 2; mesh(g, box(w + 0.06, h + 0.06, 0.09), m.black, 0, y, -0.05); panel(g, tex, w, h, y, 0.001);
  const cols = Math.round(w / 0.8), rows = Math.round(h / 0.8), lines = []; for (let i = 1; i < cols; i++) lines.push([box(0.006, h, 0.002), -w / 2 + i * w / cols, y, 0.003]); for (let i = 1; i < rows; i++) lines.push([box(w, 0.006, 0.002), 0, foot + i * h / rows, 0.003]);
  flat(mesh(g, merge(lines), m.slot)); for (const k of [-1, 1]) { mesh(g, box(0.08, foot + h * 0.9, 0.08), m.alu, k * w * 0.32, (foot + h * 0.9) / 2, -0.16); mesh(g, box(0.08, 0.06, 0.9), m.alu, k * w * 0.32, 0.03, -0.3); } return { g, c: V(0, y, 0), w, h };
}
export function projScreen(tex, { w = 3.05, foot = 0.75, legs = true, projector = true } = {}) {
  const m = mats(), g = group(null), h = w * 9 / 16, y = foot + h / 2; mesh(g, box(w + 0.14, h + 0.14, 0.04), m.black, 0, y, -0.03); panel(g, tex, w, h, y, 0.001);
  if (legs) for (const k of [-1, 1]) { mesh(g, box(0.045, foot + h, 0.045), m.alu, k * (w / 2 + 0.05), (foot + h) / 2, -0.04); mesh(g, box(0.05, 0.03, 0.9), m.alu, k * (w / 2 + 0.05), 0.015, 0); }
  if (projector) { const t = group(g, 0, 0, w * 0.62); mesh(t, box(0.5, 0.03, 0.4), m.top, 0, 0.42, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(t, cyl(0.012, 0.42, 0.012, 8), m.alu, a * 0.22, 0.21, b * 0.17); const p = group(t, 0, 0.44, 0); projector3(p); }
  return { g, c: V(0, y, 0), w, h };
}
function projector3(p) { const m = mats(); mesh(p, rbox(0.4, 0.13, 0.3, 0.025), m.white, 0, 0.065, 0); mesh(p, cyl(0.045, 0.05, 0.05, 24), m.black, 0.08, 0.075, -0.16, Math.PI / 2); flat(mesh(p, new THREE.CircleGeometry(0.036, 24), basic({ color: 0xffffff, toneMapped: false }), 0.08, 0.075, -0.186, 0, Math.PI)); }
export function hungProjector() { const m = mats(), g = group(null); mesh(g, cyl(0.02, 0.9, 0.02, 10), m.alu, 0, 0.45, 0); const p = group(g, 0, -0.14, 0); projector3(p); return { g }; }
export function tv(tex) { const m = mats(), g = group(null), w = 1.66, h = w * 9 / 16; mesh(g, box(0.8, 0.03, 0.6), m.black, 0, 0.015, 0); mesh(g, box(0.09, 1.5, 0.05), m.black, 0, 0.75, -0.06); mesh(g, rbox(w + 0.04, h + 0.04, 0.045, 0.012), m.black, 0, 1.48, 0); panel(g, tex, w, h, 1.48, 0.0235); return { g }; }
let washTex = null;
export function uplightWash({ wall = 0.42, h = 3.6, w = 1.9 } = {}) {
  if (!washTex) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(128, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 128; i++) { const y = 1 - j / 255, u = (i / 127 - 0.5) * 2, s = 0.22 + y * 0.78, e = Math.exp(-Math.pow(Math.abs(u) / s, 2) * 2.4), v = e * Math.pow(1 - y, 1.1) * Math.min(1, 0.3 + y * 7) * Math.min(1, (1 - Math.abs(u)) * 4); im.data.set([255, 255, 255, 255 * Math.min(1, v * 1.1)], (j * 128 + i) * 4); } x.putImageData(im, 0, 0); washTex = new THREE.CanvasTexture(c); }
  const g = group(null), u = K.uplight(); u.g.rotation.y = Math.PI; g.add(u.g); const mat = basic({ map: washTex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(0, h / 2, -wall + 0.012); p.renderOrder = 4; p.raycast = () => {}; g.add(p); const white = new THREE.Color(0xffffff);
  return { g, wash: p, live(t, c) { mat.color.copy(c.color).multiplyScalar(0.95 * c.power * (0.93 + 0.07 * Math.sin(t * 0.8))); u.led.color.copy(c.color).lerp(white, 0.3); } };
}
const glow = basic({ color: 0xffd9a0, toneMapped: false });
export function stringLights({ w = 9, d = 5, y = 3.9, rows = 5 } = {}) {
  const m = mats(), g = group(null), at = [];
  for (let r = 0; r < rows; r++) { const z = -d / 2 + r * d / (rows - 1), pts = []; const n = Math.max(12, Math.min(40, Math.round(w / 0.45))); for (let i = 0; i <= n; i++) { const u = i / n, x = (u - 0.5) * w, yy = y - Math.sin(u * Math.PI) * 0.5; pts.push(V(x, yy, z)); if (i && i < n) at.push([x, yy - 0.06, z]); } flat(mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 5), m.black)); }
  many(g, new THREE.SphereGeometry(0.036, 10, 8), glow, at, false);
  return { g };
}
export const stringPoles = (g, { w = 9, d = 5, y = 3.9 } = {}) => { for (const a of [-1, 1]) for (const b of [-1, 0, 1]) mesh(g, cyl(0.03, y, 0.025, 10), mats().alu, a * w / 2, y / 2, b * d / 2); };
export function deck(w = 8, d = 3.2, h = 0.6) {
  const m = mats(), g = group(null); mesh(g, box(w, h - 0.05, d), m.skirt, 0, (h - 0.05) / 2, 0); mesh(g, box(w + 0.04, 0.05, d + 0.04), m.top, 0, h - 0.025, 0); flat(mesh(g, box(w + 0.05, 0.018, 0.012), m.alu, 0, h - 0.025, d / 2 + 0.022));
  const n = Math.max(1, Math.round(h / 0.2) - 1); for (let i = 0; i < n; i++) mesh(g, box(1.1, 0.04, 0.28), m.top, w / 2 - 0.9, h - (i + 1) * h / (n + 1), d / 2 + 0.16 + i * 0.26); return { g };
}
let floorTex = null;
export function danceFloor(w = 5.4, d = 4.2) {
  if (!floorTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f1f1f2'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#17171a'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); floorTex = new THREE.CanvasTexture(c); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.colorSpace = THREE.SRGBColorSpace; floorTex.anisotropy = 8; }
  const m = mats(), g = group(null), t = floorTex.clone(); t.repeat.set(w / 1.2, d / 1.2); t.needsUpdate = true; mesh(g, box(w + 0.16, 0.022, d + 0.16), m.alu, 0, 0.011, 0);
  const p = flat(mesh(g, new THREE.PlaneGeometry(w, d), std({ map: t, roughness: 0.16, metalness: 0.05 }), 0, 0.024, 0, -Math.PI / 2)); p.receiveShadow = true; return { g };
}
export function djBooth() {
  const m = mats(), g = group(null); mesh(g, rbox(2.1, 1.02, 0.04, 0.015), m.white, 0, 0.53, 0.36); for (const k of [-1, 1]) mesh(g, rbox(0.04, 1.02, 0.62, 0.015), m.white, k * 1.04, 0.53, 0.06); mesh(g, box(2.0, 0.04, 0.66), m.top, 0, 0.9, 0.02);
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; mark(c.getContext('2d'), 256, 128, 330, '#121214', '#d7191f', '#8f959c', '#f1f1f2'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  flat(mesh(g, new THREE.PlaneGeometry(1.7, 0.85), std({ map: t, transparent: true, roughness: 0.5 }), 0, 0.53, 0.3815)); const d = K.djDeck(); d.g.position.set(0, 0.92, 0.02); d.g.rotation.y = Math.PI; g.add(d.g);
  const l = group(g, 0.78, 0.95, 0.02, Math.PI - 0.3); mesh(l, box(0.34, 0.015, 0.23), m.alu); mesh(l, box(0.34, 0.22, 0.01), m.alu, 0, 0.115, -0.13, -0.25);
  return { g, live(t) { d.plates[0].rotation.y = d.plates[1].rotation.y = -t * 2.1; } };
}
export function drums() {
  const m = mats(), g = group(null); mesh(g, box(2.4, 0.3, 1.9), m.skirt, 0, 0.15, 0); const k = group(g, 0, 0.3, 0);
  const drum = (r, h, x, y, z, rx = 0) => { const d = group(k, x, y, z); d.rotation.x = rx; mesh(d, cyl(r, h, r, 36), m.shell); for (const s of [-1, 1]) { mesh(d, new THREE.TorusGeometry(r, 0.012, 8, 36), m.alu, 0, s * h / 2, 0, Math.PI / 2); flat(mesh(d, cyl(r - 0.01, 0.006, r - 0.01, 36), m.white, 0, s * h / 2, 0)); } };
  drum(0.29, 0.42, 0, 0.3, 0.2, Math.PI / 2); drum(0.16, 0.2, -0.2, 0.75, 0.12, 0.3); drum(0.17, 0.2, 0.2, 0.75, 0.12, 0.3); drum(0.21, 0.34, 0.58, 0.42, -0.1); drum(0.18, 0.13, -0.5, 0.56, -0.15);
  for (const [x, y, z, r] of [[-0.8, 1.15, 0.1, 0.23], [0.8, 1.2, 0.15, 0.26], [-0.86, 0.82, -0.2, 0.18]]) { mesh(k, cyl(0.012, y, 0.012, 8), m.alu, x, y / 2, z); mesh(k, new THREE.ConeGeometry(r, 0.035, 36, 1, true), m.brass, x, y, z, 0.18); } return { g };
}
export function soundDesk() { const g = group(null), c = K.roadCase(1.3, 0.62, 0.78), d = K.board(); d.g.scale.setScalar(1.12); d.g.position.y = c.top; c.g.add(d.g); g.add(c.g); return { g, live: t => d.move(t) }; }
export function trussArch(w = 8.4, h = 3.9) { const m = mats(), g = group(null); for (const k of [-1, 1]) { truss(g, V(k * w / 2, 0.06, 0), V(k * w / 2, h, 0)); mesh(g, box(0.8, 0.05, 0.8), m.top, k * w / 2, 0.025, 0); } truss(g, V(-w / 2 - 0.15, h, 0), V(w / 2 + 0.15, h, 0)); return { g }; }
export function arrayTower() { const g = group(null), a = lineArray(5); truss(g, V(0, 0.05, -0.42), V(0, 4.1, -0.42)); truss(g, V(0, 4.0, -0.6), V(0, 4.0, 0.35), 0.24); mesh(g, box(1.1, 0.08, 1.4), mats().top, 0, 0.04, -0.3); a.g.position.set(0, 3.7, 0.12); g.add(a.g); return { g }; }

/* ---------- furniture and people ---------- */
let chairGeo = null, stackGeo = null, pewGeo = null, guest = null;
const chiavari = () => chairGeo ||= merge([[box(0.4, 0.03, 0.4), 0, 0.45, 0], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cyl(0.014, 0.45, 0.014, 6), a * 0.17, 0.225, b * 0.17]), ...[-1, 0, 1].map(a => [cyl(0.012, 0.46, 0.012, 6), a * 0.17, 0.68, -0.18]), [box(0.38, 0.03, 0.025), 0, 0.9, -0.18], [box(0.36, 0.022, 0.02), 0, 0.72, -0.18]]);
export function roundTable(parent, x, z, seats = 8) {
  const m = mats(), g = group(parent, x, 0, z), r = 0.8; const prof = [[0.72, 0.01], [0.74, 0.3], [0.79, 0.7], [r, 0.745], [r - 0.02, 0.76], [0, 0.76]].map(p => new THREE.Vector2(...p)); mesh(g, new THREE.LatheGeometry(prof, 48), m.cloth);
  mesh(g, cyl(0.05, 0.2, 0.07, 16), m.gold, 0, 0.86, 0); many(g, new THREE.SphereGeometry(0.085, 10, 8), m.bloom, [[0, 1.05, 0], [0.09, 1, 0.03], [-0.08, 1.0, 0.05], [0.02, 0.99, -0.1], [-0.06, 1.08, -0.05]]); many(g, new THREE.SphereGeometry(0.07, 8, 6), m.leaf, [[0.12, 0.95, -0.07], [-0.13, 0.94, 0], [0.03, 0.94, 0.12]]);
  many(g, cyl(0.028, 0.07, 0.028, 12), basic({ color: 0xffcf8a, toneMapped: false }), [0, 1, 2].map(i => [Math.cos(i * 2.1 + 0.5) * 0.28, 0.795, Math.sin(i * 2.1 + 0.5) * 0.28]), false);
  many(g, chiavari(), m.gold, [...Array(seats)].map((_, i) => { const a = i / seats * Math.PI * 2; return [Math.sin(a) * 1.12, 0, Math.cos(a) * 1.12, a + Math.PI]; })); return g;
}
/* a whole ballroom of them: one draw call per part, however many tables */
export function roundTables(parent, spots, seats = 8) {
  const one = group(null); roundTable(one, 0, 0, seats); one.updateMatrixWorld(true); const o = new THREE.Object3D(), M = new THREE.Matrix4();
  one.traverse(a => { if (!a.isMesh) return; const n = a.isInstancedMesh ? a.count : 1, im = new THREE.InstancedMesh(a.geometry, a.material, n * spots.length); let i = 0;
    for (const [x, z] of spots) for (let k = 0; k < n; k++) { if (a.isInstancedMesh) { a.getMatrixAt(k, M); M.premultiply(a.matrixWorld); } else M.copy(a.matrixWorld); o.position.set(x, 0, z); o.updateMatrix(); im.setMatrixAt(i++, M.premultiply(o.matrix)); }
    im.castShadow = a.castShadow; im.receiveShadow = a.receiveShadow; im.computeBoundingSphere(); parent.add(im); });
}
/* a chair's back is on -z: turned round, the row looks at the stage */
export function chairRows(parent, { rows = 4, cols = 6, x = 0, z = 0, gap = 1.6, sx = 0.58, sz = 0.95, xs = null } = {}) {
  stackGeo ||= merge([[rbox(0.46, 0.05, 0.44, 0.02), 0, 0.45, 0], [rbox(0.46, 0.42, 0.04, 0.02), 0, 0.72, -0.21, -0.12], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cyl(0.012, 0.45, 0.012, 6), a * 0.2, 0.225, b * 0.18])]);
  const at = []; for (let r = 0; r < rows; r++) for (const s of [-1, 1]) for (const c of xs || [...Array(cols)].map((_, i) => gap / 2 + 0.25 + i * sx)) at.push([x + s * c, 0, z + r * sz, Math.PI]); return many(parent, stackGeo, mats().seat, at);
}
export function pews(parent, { rows = 4, z = 0, sz = 1.15, w = 3.6, gap = 1.7, xs = [gap / 2 + w / 2] } = {}) {
  pewGeo = merge([[box(w, 0.05, 0.42), 0, 0.44, 0], [box(w, 0.5, 0.045), 0, 0.74, -0.22, -0.14], [box(0.06, 0.88, 0.52), -w / 2, 0.44, -0.02], [box(0.06, 0.88, 0.52), w / 2, 0.44, -0.02]]);
  const at = []; for (let r = 0; r < rows; r++) for (const s of [-1, 1]) for (const x of xs) at.push([s * x, 0, z + r * sz, Math.PI]); return many(parent, pewGeo, mats().wood, at);
}
export function crowd(parent, { n = 90, w = 15, z0 = 4.4, z1 = 8 } = {}) {
  guest ||= merge([[new THREE.LatheGeometry([[0.12, 0.8], [0.155, 0.92], [0.145, 1.08], [0.19, 1.3], [0.185, 1.4], [0.07, 1.47], [0.05, 1.54]].map(p => new THREE.Vector2(...p)), 14), 0, 0, 0], [new THREE.SphereGeometry(0.105, 14, 10), 0, 1.64, 0], ...[-1, 1].map(s => [new THREE.CylinderGeometry(0.075, 0.05, 0.86, 8), s * 0.075, 0.43, 0]), [new THREE.CapsuleGeometry(0.038, 0.44, 3, 6), -0.215, 1.1, 0, 0, 0, -0.08], [new THREE.CapsuleGeometry(0.036, 0.5, 3, 6), 0.27, 1.6, 0.05, 0, 0, -0.2]]);
  let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, at = []; for (let i = 0; i < n; i++) at.push([(r() - 0.5) * w, 0, z0 + r() * (z1 - z0), (r() - 0.5) * 0.9 + Math.PI, 0.94 + r() * 0.14]); return many(parent, guest, mats().person, at, false);
}
export { K };
