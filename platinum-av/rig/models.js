/* Platinum Audio/Visual: the equipment, modelled in code. 1 unit = 1 metre.
   Every builder returns { g, ...parts }, with g standing on y = 0 and facing +z.
   No maker's name or logo appears on any model. */
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export const RED = 0xd7191f;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- materials (shared, made once) ---------- */
let M = null;
export function materials() {
  if (M) return M;
  const std = o => new THREE.MeshStandardMaterial(o);
  M = {
    black: std({ color: 0x1d1d20, roughness: 0.42, metalness: 0.2 }),
    deck: std({ color: 0x29292d, roughness: 0.6, metalness: 0.3 }),
    slot: std({ color: 0x0b0d10, roughness: 0.9 }),
    platinum: std({ color: 0xd4d6d9, roughness: 0.24, metalness: 1 }),
    satin: std({ color: 0xbabcc0, roughness: 0.42, metalness: 0.95 }),
    white: std({ color: 0xf0f1f2, roughness: 0.38, metalness: 0.05 }),
    rubber: std({ color: 0x101215, roughness: 0.85 }),
    cone: std({ color: 0x3a3a3f, roughness: 0.62, metalness: 0.2, side: THREE.DoubleSide }),
    horn: std({ color: 0x141416, roughness: 0.45, metalness: 0.2, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b0b0e, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 }),
    red: std({ color: RED, roughness: 0.35, metalness: 0.15 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xff3a34, toneMapped: false }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
  };
  return M;
}

/* ---------- helpers ---------- */
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};
const rbox = (w, h, d, r = 0.01, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);
const cyl = (r, h, r2 = r, s = 40) => new THREE.CylinderGeometry(r2, r, h, s);
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
const rod = (parent, a, b, r, mat) => {
  const d = b.clone().sub(a), m = mesh(parent, cyl(r, d.length(), r, 16), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const instanced = (parent, geo, mat, items, colour) => {
  const im = new THREE.InstancedMesh(geo, mat, items.length), o = new THREE.Object3D(), c = new THREE.Color();
  items.forEach((p, i) => {
    o.position.set(p[0], p[1], p[2]); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (colour) im.setColorAt(i, c.set(colour(i)));
  });
  parent.add(im);
  return im;
};
const tripod = (g, h, spread, m) => {
  rod(g, V(0, 0.16, 0), V(0, h, 0), 0.017, m.satin);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + Math.PI / 2, x = Math.cos(a) * spread, z = Math.sin(a) * spread;
    rod(g, V(0, 0.42, 0), V(x, 0.012, z), 0.011, m.black);
    rod(g, V(0, 0.18, 0), V(x * 0.5, 0.22, z * 0.5), 0.007, m.black);
    mesh(g, new THREE.SphereGeometry(0.018, 14, 10), m.rubber, x, 0.016, z);
  }
  mesh(g, cyl(0.03, 0.06), m.black, 0, 0.42, 0);
};

/* ---------- a drawn screen: a canvas the scene repaints ---------- */
export function drawn(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const api = { tex, last: -1, paint(t) { if (t - api.last < 1 / 24 && t >= api.last && api.last >= 0) return; api.last = t; paint(x, w, h, t); tex.needsUpdate = true; } };
  api.paint(0);
  return api;
}
const wave = (i, t) => {
  const a = Math.sin(i * 0.42 + t * 1.7) * 0.5 + Math.sin(i * 0.17 - t * 1.1) * 0.35 + Math.sin(i * 0.93 + t * 2.6) * 0.15;
  return 0.16 + 0.84 * Math.abs(a);
};
/* sound, drawn as light: the one picture every screen in the rig shows */
export const paintWave = (x, w, h, t) => {
  x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, w, h);
  const n = 48, step = w / (n + 2), bw = step * 0.5;
  for (let i = 0; i < n; i++) {
    const env = Math.sin(Math.PI * (i + 0.5) / n), a = wave(i, t) * env * h * 0.36 + h * 0.008;
    x.fillStyle = i % 8 === 3 ? '#ffffff' : i % 2 ? '#f0302b' : '#b9141a';
    x.beginPath(); x.roundRect(step * (i + 1.25), h / 2 - a, bw, a * 2, bw / 2); x.fill();
  }
};
const paintMeters = (x, w, h, t) => {
  x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, w, h);
  const n = 16, s = w / (n + 1);
  for (let i = 0; i < n; i++) {
    const v = wave(i * 2.3, t * 1.4) * 0.9;
    for (let k = 0; k < 14; k++) {
      x.fillStyle = k / 14 < v ? (k > 9 ? '#f0302b' : '#eceef0') : '#26262a';
      x.fillRect(s * (i + 0.7), h * 0.9 - (k + 1) * h * 0.055, s * 0.6, h * 0.038);
    }
  }
  x.fillStyle = '#f0f1f2'; x.fillRect(s * 0.7, h * 0.05, w * 0.3, h * 0.045);
};

/* ---------- PA speaker ---------- */
export function speaker({ stand = 0 } = {}) {
  const m = materials(), g = group(), s = group(g, 0, stand, 0);
  if (stand) tripod(g, stand + 0.02, 0.42, m);
  const f = new THREE.Shape();   // the cabinet's footprint: wide at the front, narrow behind
  f.moveTo(-0.185, 0.16); f.lineTo(0.185, 0.16); f.lineTo(0.125, -0.17); f.lineTo(-0.125, -0.17); f.closePath();
  const cab = new THREE.ExtrudeGeometry(f, { depth: 0.62, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4 });
  cab.rotateX(-Math.PI / 2); cab.scale(1, 1, -1); cab.computeVertexNormals();
  // the z flip turns the faces inside out: turn the winding back
  const idx = cab.index; if (idx) idx.array.reverse(); else { const p = cab.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const a = p[i + k]; p[i + k] = p[i + 6 + k]; p[i + 6 + k] = a; } cab.computeVertexNormals(); }
  mesh(s, cab, m.black, 0, 0.012, 0);
  mesh(s, rbox(0.35, 0.6, 0.02, 0.009), m.deck, 0, 0.322, 0.172);
  // woofer
  const w = group(s, 0, 0.205, 0.182);
  const collar = new THREE.CylinderGeometry(0.147, 0.147, 0.03, 72, 1, true); collar.rotateX(Math.PI / 2);
  mesh(w, collar, m.horn, 0, 0, 0.015);
  mesh(w, new THREE.TorusGeometry(0.148, 0.007, 14, 72), m.platinum, 0, 0, 0.03);
  mesh(w, new THREE.CircleGeometry(0.146, 56), m.slot, 0, 0, 0.0012);
  const moving = group(w);
  mesh(moving, new THREE.TorusGeometry(0.127, 0.012, 14, 64), m.rubber, 0, 0, 0.022);
  const cone = new THREE.LatheGeometry([[0.117, 0.024], [0.09, 0.014], [0.064, 0.0065], [0.045, 0.003]].map(p => new THREE.Vector2(...p)), 64);
  mesh(moving, cone, m.cone, 0, 0, 0, Math.PI / 2);
  mesh(moving, new THREE.SphereGeometry(0.075, 40, 16, 0, Math.PI * 2, 0, Math.PI / 4.2), m.platinum, 0, 0, -0.046, Math.PI / 2);
  // horn
  const h = group(s, 0, 0.485, 0.184);
  mesh(h, rbox(0.27, 0.15, 0.012, 0.006), m.black);
  const flare = new THREE.CylinderGeometry(0.105, 0.022, 0.07, 4, 1, true); flare.rotateY(Math.PI / 4); flare.rotateX(Math.PI / 2); flare.scale(1.65, 0.86, 1);
  const hornFace = mesh(h, flare, m.horn, 0, 0, -0.026); hornFace.castShadow = false;
  mesh(h, new THREE.PlaneGeometry(0.24, 0.124), m.slot, 0, 0, 0.0065).castShadow = false;
  hornFace.position.z = 0.042;
  mesh(h, cyl(0.02, 0.01), m.platinum, 0, 0, 0.016, Math.PI / 2);
  // the red line
  mesh(s, rbox(0.35, 0.006, 0.006, 0.002, 1), m.red, 0, 0.398, 0.183).castShadow = false;
  [-0.15, 0.15].forEach(x => [0.05, 0.595].forEach(y => mesh(s, cyl(0.006, 0.004, 0.006, 12), m.satin, x, y, 0.183, Math.PI / 2)));
  return { g, cone: moving, out: V(0, stand + 0.2, -0.17) };
}

/* ---------- digital sound board ---------- */
export function board() {
  const m = materials(), g = group();
  const prof = [[-0.38, 0.0], [-0.38, 0.055], [0.08, 0.15], [0.33, 0.335], [0.375, 0.335], [0.375, 0]];
  const shape = k => { const s = new THREE.Shape(); prof.forEach(([a, b], i) => (i ? s.lineTo(a * k, b * k + (k > 1 ? -0.004 : 0)) : s.moveTo(a * k, b * k + (k > 1 ? -0.004 : 0)))); s.closePath(); return s; };
  const side = (w, k, bev) => { const e = new THREE.ExtrudeGeometry(shape(k), { depth: w, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3 }); e.translate(0, 0, -w / 2); e.rotateY(Math.PI / 2); return e; };
  mesh(g, side(1.06, 1, 0.004), m.black, 0, 0.012, 0);
  [-0.548, 0.548].forEach(x => mesh(g, side(0.016, 1.03, 0.006), m.platinum, x, 0.014, 0));
  // lower deck: faders
  const d1 = group(g, 0, 0.1215, 0.15); d1.rotation.x = Math.atan2(0.095, 0.46);
  mesh(d1, rbox(1.04, 0.006, 0.45, 0.003, 1), m.deck, 0, -0.002, 0);
  const N = 17, fx = i => -0.48 + i * 0.96 / (N - 1);
  instanced(d1, new THREE.BoxGeometry(0.006, 0.003, 0.2), m.slot, [...Array(N)].map((_, i) => [fx(i), 0.0025, 0.095]));
  const cap = new RoundedBoxGeometry(0.03, 0.02, 0.046, 2, 0.005);
  const base = [...Array(N)].map((_, i) => 0.095 + Math.sin(i * 1.27) * 0.05 - 0.01);
  const faders = instanced(d1, cap, m.platinum, base.map((z, i) => [fx(i), 0.012, z])); faders.castShadow = true;
  const line = instanced(d1, new THREE.BoxGeometry(0.031, 0.001, 0.003), m.red, base.map((z, i) => [fx(i), 0.0226, z]));
  const cols = ['#f0302b', '#eef0f2', '#eef0f2', '#f2a33a', '#f0302b', '#eef0f2', '#eef0f2', '#f0302b'];
  const lit = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const keys = []; for (let r = 0; r < 3; r++) for (let i = 0; i < N; i++) keys.push([fx(i), 0.005, -0.045 - r * 0.036]);
  instanced(d1, new RoundedBoxGeometry(0.03, 0.01, 0.014, 2, 0.003), lit, keys, i => (((i * 7 + (i % 5)) % 6) < 2 ? cols[i % 8] : '#55565b'));
  instanced(d1, new RoundedBoxGeometry(0.044, 0.006, 0.026, 1, 0.002), lit, [...Array(N)].map((_, i) => [fx(i), 0.004, -0.17]), i => (i > 12 ? '#e23a35' : i % 4 === 0 ? '#ffffff' : '#c9ccd0'));
  // upper deck: the screen and the knobs
  const d2 = group(g, 0, 0.2595, -0.205); d2.rotation.x = Math.atan2(0.185, 0.25);
  mesh(d2, rbox(1.04, 0.006, 0.29, 0.003, 1), m.deck, 0, -0.002, 0);
  const scr = drawn(512, 300, paintMeters);
  mesh(d2, rbox(0.42, 0.012, 0.262, 0.006), m.slot, 0, 0.004, 0);
  const sm = mesh(d2, new THREE.PlaneGeometry(0.39, 0.232), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), 0, 0.0106, 0, -Math.PI / 2);
  sm.castShadow = false;
  const kn = []; for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) kn.push([s * (0.27 + i * 0.062), 0.014, -0.085 + r * 0.085]);
  const knobs = instanced(d2, cyl(0.016, 0.026, 0.014, 24), m.platinum, kn); knobs.castShadow = true;
  instanced(d2, new THREE.TorusGeometry(0.021, 0.0025, 6, 28).rotateX(Math.PI / 2), lit, kn.map(p => [p[0], 0.002, p[2]]), i => (i % 5 === 0 ? '#ffffff' : '#f0302b'));
  mesh(g, rbox(1.06, 0.006, 0.006, 0.002, 1), m.red, 0, 0.034, 0.3955).castShadow = false;
  const o = new THREE.Object3D();
  const move = t => {
    for (let i = 0; i < N; i++) {
      const z = base[i] + Math.sin(t * 0.55 + i * 0.9) * 0.022 * (i % 3 === 0 ? 1 : 0.25);
      o.position.set(fx(i), 0.012, z); o.updateMatrix(); faders.setMatrixAt(i, o.matrix);
      o.position.y = 0.0226; o.updateMatrix(); line.setMatrixAt(i, o.matrix);
    }
    faders.instanceMatrix.needsUpdate = line.instanceMatrix.needsUpdate = true;
    scr.paint(t);
  };
  return { g, move };
}
/* the road case the board stands on */
export function roadCase(w = 1.24, h = 0.62, d = 0.8) {
  const m = materials(), g = group();
  mesh(g, rbox(w, h - 0.06, d, 0.012), m.black, 0, h / 2 + 0.02, 0);
  for (const y of [0.06, h - 0.02]) for (const z of [-1, 1]) mesh(g, rbox(w + 0.012, 0.03, 0.03, 0.004, 1), m.satin, 0, y, z * (d / 2 - 0.008));
  for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(g, rbox(0.032, h - 0.06, 0.032, 0.004, 1), m.satin, x * (w / 2 - 0.008), h / 2 + 0.02, z * (d / 2 - 0.008));
  mesh(g, rbox(0.2, 0.09, 0.01, 0.004, 1), m.satin, 0, h * 0.56, d / 2 + 0.003);
  mesh(g, rbox(0.13, 0.02, 0.022, 0.008), m.rubber, 0, h * 0.56, d / 2 + 0.014);
  for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(g, cyl(0.03, 0.024, 0.03, 20), m.rubber, x * (w / 2 - 0.1), 0.03, z * (d / 2 - 0.1), 0, 0, Math.PI / 2);
  return { g, top: h - 0.01 };
}

/* ---------- PTZ livestream camera ---------- */
export function camera({ stand = 0, scale = 1 } = {}) {
  const m = materials(), g = group();
  if (stand) tripod(g, stand + 0.01, 0.34, m);
  const b = group(g, 0, stand, 0); b.scale.setScalar(scale);
  mesh(b, cyl(0.085, 0.045, 0.078), m.white, 0, 0.0225, 0);
  mesh(b, new THREE.TorusGeometry(0.0805, 0.003, 8, 64), m.red, 0, 0.036, 0, Math.PI / 2).castShadow = false;
  const pan = group(b, 0, 0.047, 0);
  mesh(pan, cyl(0.075, 0.02, 0.075), m.white, 0, 0.01, 0);
  [-1, 1].forEach(s => { mesh(pan, rbox(0.022, 0.13, 0.085, 0.01), m.white, s * 0.082, 0.075, 0); mesh(pan, cyl(0.026, 0.006), m.satin, s * 0.095, 0.103, 0, 0, 0, Math.PI / 2); });
  const tilt = group(pan, 0, 0.103, 0);
  mesh(tilt, rbox(0.138, 0.112, 0.15, 0.032, 6), m.white, 0, 0, 0);
  mesh(tilt, cyl(0.05, 0.03, 0.046), m.black, 0, 0, 0.085, Math.PI / 2);
  mesh(tilt, new THREE.TorusGeometry(0.046, 0.0035, 10, 56), m.platinum, 0, 0, 0.1);
  mesh(tilt, new THREE.SphereGeometry(0.062, 32, 12, 0, Math.PI * 2, 0, 0.72), m.glass, 0, 0, 0.054, Math.PI / 2);
  const tally = mesh(tilt, new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe5484d, toneMapped: false }), 0.045, 0.036, 0.0755);
  return { g, pan, tilt, tally };
}

/* ---------- projection screen on a frame ---------- */
export function bigScreen({ w = 2.5, h = 1.4, foot = 0.62, paint = paintWave } = {}) {
  const m = materials(), g = group(), s = group(g, 0, foot + h / 2, 0);
  mesh(s, rbox(w + 0.07, h + 0.07, 0.035, 0.012), m.black);
  const pic = drawn(1024, Math.round(1024 * h / w), paint);
  mesh(s, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: pic.tex, toneMapped: false }), 0, 0, 0.0185).castShadow = false;
  [-1, 1].forEach(k => {
    rod(g, V(k * w * 0.36, 0.02, -0.03), V(k * w * 0.36, foot, -0.03), 0.02, m.satin);
    rod(g, V(k * w * 0.36, 0.018, -0.42), V(k * w * 0.36, 0.018, 0.36), 0.018, m.satin);
  });
  return { g, pic };
}

/* ---------- DJ controller ---------- */
export function djDeck() {
  const m = materials(), g = group();
  mesh(g, rbox(1.12, 0.07, 0.56, 0.016), m.black, 0, 0.045, 0);
  mesh(g, rbox(1.13, 0.006, 0.57, 0.003, 1), m.satin, 0, 0.012, 0);
  mesh(g, rbox(1.08, 0.004, 0.52, 0.002, 1), m.deck, 0, 0.0815, 0);
  const plates = [-0.34, 0.34].map(x => {
    const p = group(g, x, 0.084, 0.035);
    mesh(p, cyl(0.183, 0.022, 0.178, 72), m.platinum, 0, 0.011, 0);
    mesh(p, cyl(0.168, 0.004, 0.168, 72), m.rubber, 0, 0.024, 0);
    [0.075, 0.105, 0.135].forEach(r => mesh(p, new THREE.TorusGeometry(r, 0.0012, 6, 72), m.deck, 0, 0.0265, 0, Math.PI / 2).castShadow = false);
    mesh(p, cyl(0.055, 0.004, 0.055, 48), m.red, 0, 0.026, 0);
    mesh(p, rbox(0.007, 0.003, 0.1, 0.001, 1), m.glow, 0, 0.0275, -0.112).castShadow = false;
    mesh(p, cyl(0.006, 0.012, 0.005, 16), m.platinum, 0, 0.032, 0);
    return p;
  });
  const lit = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  [-0.07, 0, 0.07].forEach(x => {
    mesh(g, rbox(0.006, 0.002, 0.14, 0.001, 1), m.slot, x, 0.0845, 0.11);
    [-0.2, -0.13, -0.06].forEach(z => mesh(g, cyl(0.016, 0.024, 0.014, 24), m.platinum, x, 0.096, z));
  });
  const faders = [-0.07, 0, 0.07].map((x, i) => mesh(g, rbox(0.034, 0.018, 0.026, 0.004), m.platinum, x, 0.095, 0.08 + i * 0.03));
  const pads = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) pads.push([s * 0.34 - 0.096 + i * 0.064, 0.087, 0.235]);
  const pm = instanced(g, new RoundedBoxGeometry(0.052, 0.01, 0.03, 2, 0.004), lit, pads, i => ['#f0302b', '#eef0f2', '#f2a33a', '#eef0f2'][i % 4]);
  return { g, plates, faders, pads: pm };
}

/* ---------- photo booth: a ring light round a camera and a screen ---------- */
const paintBooth = (x, w, h, t) => {
  const k = t % 5;
  x.fillStyle = k > 3 && k < 3.18 ? '#ffffff' : '#0c0c0e'; x.fillRect(0, 0, w, h);
  if (k > 3 && k < 3.18) return;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (k < 3) {
    x.fillStyle = '#ffffff'; x.font = `800 ${h * 0.46}px Archivo, sans-serif`; x.fillText(String(3 - Math.floor(k)), w / 2, h * 0.47);
    x.fillStyle = '#f0302b'; x.fillRect(w * 0.16, h * 0.84, w * 0.68 * (k / 3), h * 0.018);
  } else {   // the print: a gold backdrop and a line for the event's name
    x.fillStyle = '#f4f6f8'; x.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.8);
    x.fillStyle = '#d8b25a'; x.fillRect(w * 0.17, h * 0.135, w * 0.66, h * 0.56);
    x.fillStyle = '#e7cb84'; for (let i = 0; i < 40; i++) x.fillRect(w * (0.18 + ((i * 37) % 63) / 100), h * (0.145 + ((i * 53) % 52) / 100), 9, 9);
    x.fillStyle = '#14181d'; [0.34, 0.5, 0.66].forEach((p, i) => { x.beginPath(); x.arc(w * p, h * (0.45 + (i % 2) * 0.03), w * 0.068, 0, 7); x.fill(); x.beginPath(); x.roundRect(w * (p - 0.1), h * (0.53 + (i % 2) * 0.03), w * 0.2, h * (0.165 - (i % 2) * 0.03), [40, 40, 0, 0]); x.fill(); });
    x.fillStyle = '#d7191f'; x.fillRect(w * 0.3, h * 0.77, w * 0.4, h * 0.028);
  }
};
export function photoBooth() {
  const m = materials(), g = group();
  mesh(g, cyl(0.27, 0.025, 0.26, 64), m.platinum, 0, 0.0125, 0);
  mesh(g, rbox(0.1, 0.98, 0.07, 0.02), m.white, 0, 0.5, 0);
  const h = group(g, 0, 1.3, 0.02); h.rotation.x = -0.05;
  mesh(h, cyl(0.345, 0.05, 0.345, 80), m.white, 0, 0, 0, Math.PI / 2);
  const ring = mesh(h, new THREE.TorusGeometry(0.305, 0.02, 20, 90), m.lamp, 0, 0, 0.028); ring.castShadow = false;
  mesh(h, new THREE.TorusGeometry(0.345, 0.008, 12, 90), m.platinum, 0, 0, 0.022);
  const pic = drawn(360, 480, paintBooth);
  mesh(h, rbox(0.33, 0.42, 0.03, 0.012), m.black, 0, -0.022, 0.036);
  mesh(h, new THREE.PlaneGeometry(0.29, 0.385), new THREE.MeshBasicMaterial({ map: pic.tex, toneMapped: false }), 0, -0.022, 0.0525).castShadow = false;
  mesh(h, cyl(0.026, 0.022), m.black, 0, 0.232, 0.036, Math.PI / 2);
  mesh(h, new THREE.CircleGeometry(0.018, 32), m.glass, 0, 0.232, 0.0476);
  mesh(g, rbox(0.106, 0.006, 0.076, 0.002, 1), m.red, 0, 0.93, 0).castShadow = false;
  return { g, pic, ring };
}

/* ---------- uplight ---------- */
export function uplight() {
  const m = materials(), g = group();
  [-1, 1].forEach(s => { mesh(g, rbox(0.012, 0.19, 0.04, 0.004, 1), m.satin, s * 0.125, 0.1, 0); mesh(g, cyl(0.018, 0.02), m.platinum, s * 0.138, 0.16, 0, 0, 0, Math.PI / 2); });
  mesh(g, rbox(0.262, 0.012, 0.16, 0.004, 1), m.satin, 0, 0.007, 0);
  const can = group(g, 0, 0.165, 0); can.rotation.x = -0.34;
  mesh(can, cyl(0.098, 0.2, 0.112, 56), m.black);
  for (let i = 0; i < 4; i++) mesh(can, new THREE.TorusGeometry(0.101 + i * 0.0014, 0.004, 8, 56), m.deck, 0, -0.07 + i * 0.022, 0, Math.PI / 2);
  mesh(can, new THREE.TorusGeometry(0.108, 0.007, 12, 56), m.platinum, 0, 0.1, 0, Math.PI / 2);
  const led = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const pos = [[0, 0.104, 0]]; for (let r = 1; r < 3; r++) for (let i = 0; i < r * 6; i++) { const a = i / (r * 6) * Math.PI * 2; pos.push([Math.cos(a) * r * 0.038, 0.104, Math.sin(a) * r * 0.038]); }
  instanced(can, cyl(0.015, 0.008, 0.013, 16), led, pos);
  return { g, led };
}

/* ---------- 2 x 2 video wall: one picture across four screens ---------- */
export function videoWall() {
  const m = materials(), g = group(), w = 0.96, h = 0.54, foot = 0.42;
  const pic = drawn(1024, 576, paintWave);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    const p = group(g, (c - 0.5) * (w + 0.012), foot + h / 2 + r * (h + 0.012), 0);
    mesh(p, rbox(w, h, 0.05, 0.006, 2), m.black);
    const pl = new THREE.PlaneGeometry(w - 0.018, h - 0.018), uv = pl.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + c) / 2, (uv.getY(i) + r) / 2);
    mesh(p, pl, new THREE.MeshBasicMaterial({ map: pic.tex, toneMapped: false }), 0, 0, 0.0256).castShadow = false;
  }
  mesh(g, rbox(w * 2 + 0.01, h * 2 + 0.01, 0.03, 0.004, 1), m.slot, 0, foot + h + 0.006, -0.012);
  [-1, 1].forEach(k => { rod(g, V(k * 0.55, 0.02, -0.05), V(k * 0.55, foot + h * 1.6, -0.05), 0.02, m.satin); rod(g, V(k * 0.55, 0.02, -0.38), V(k * 0.55, 0.02, 0.32), 0.018, m.satin); });
  rod(g, V(-0.55, 0.26, -0.05), V(0.55, 0.26, -0.05), 0.014, m.satin);
  return { g, pic };
}

/* ---------- podium with a gooseneck microphone ---------- */
export function podium() {
  const m = materials(), g = group();
  mesh(g, rbox(0.52, 0.03, 0.42, 0.008), m.satin, 0, 0.015, 0);
  mesh(g, rbox(0.4, 0.95, 0.26, 0.014), m.black, 0, 0.5, 0);
  [-1, 1].forEach(k => mesh(g, rbox(0.03, 0.96, 0.3, 0.01), m.platinum, k * 0.212, 0.5, 0));
  mesh(g, rbox(0.394, 0.008, 0.268, 0.002, 1), m.red, 0, 0.8, 0).castShadow = false;
  const top = group(g, 0, 1.0, 0); top.rotation.x = 0.26;   // the reading side slopes to the speaker, behind
  mesh(top, rbox(0.62, 0.03, 0.46, 0.01), m.platinum, 0, 0, 0);
  const c = new THREE.CatmullRomCurve3([V(0, 1.0, 0.02), V(0, 1.14, 0.03), V(0, 1.27, 0.0), V(0, 1.36, -0.08), V(0, 1.4, -0.17)]);
  mesh(g, new THREE.TubeGeometry(c, 60, 0.0085, 14), m.black);
  mesh(g, cyl(0.03, 0.03, 0.024), m.black, 0, 1.025, 0.02);
  const tip = c.getPoint(1), dir = c.getTangent(1), head = group(g, tip.x, tip.y, tip.z);
  head.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
  mesh(head, cyl(0.013, 0.05), m.platinum, 0, 0.015, 0);
  mesh(head, new THREE.CapsuleGeometry(0.023, 0.045, 10, 28), m.rubber, 0, 0.07, 0);
  mesh(head, new THREE.TorusGeometry(0.0155, 0.003, 8, 32), m.red, 0, 0.034, 0, Math.PI / 2);
  return { g, head: head.position.clone() };
}

/* ---------- microphone plug and its socket ---------- */
export function plug() {
  const m = materials(), g = group();   // along x, pins toward -x
  const ax = o => { o.rotation.z = Math.PI / 2; return o; };
  ax(mesh(g, cyl(0.095, 0.36, 0.095, 56), m.platinum, 0, 0, 0));
  ax(mesh(g, cyl(0.099, 0.05, 0.099, 56), m.satin, 0.1, 0, 0));
  ax(mesh(g, cyl(0.0965, 0.014, 0.0965, 56), m.red, 0.04, 0, 0));
  ax(mesh(g, cyl(0.088, 0.01, 0.088, 56), m.slot, -0.178, 0, 0));
  ax(mesh(g, cyl(0.052, 0.24, 0.084, 48), m.rubber, 0.29, 0, 0));
  for (let i = 0; i < 4; i++) mesh(g, new THREE.TorusGeometry(0.07 - i * 0.0055, 0.0055, 8, 40), m.rubber, 0.24 + i * 0.045, 0, 0, 0, Math.PI / 2);
  [[0.04, 0.026], [0.04, -0.026], [-0.036, 0]].forEach(([y, z]) => ax(mesh(g, cyl(0.0095, 0.14, 0.0095, 16), m.platinum, -0.235, y, z * 1.5)));
  return { g, tail: V(0.41, 0, 0) };
}
export function socket() {
  const m = materials(), g = group();   // faces +x
  mesh(g, rbox(0.07, 0.62, 0.62, 0.02), m.black);
  const face = group(g, 0.036, 0, 0); face.rotation.z = -Math.PI / 2;
  mesh(face, cyl(0.17, 0.016, 0.165, 64), m.satin);
  mesh(face, cyl(0.115, 0.05, 0.11, 56), m.black, 0, 0.026, 0);
  mesh(face, cyl(0.093, 0.004, 0.093, 56), m.slot, 0, 0.0515, 0);
  const on = new THREE.MeshBasicMaterial({ color: 0x55565b, toneMapped: false });
  mesh(face, new THREE.TorusGeometry(0.142, 0.006, 10, 64), on, 0, 0.011, 0, Math.PI / 2).castShadow = false;
  [[0.24, 0.24], [0.24, -0.24], [-0.24, 0.24], [-0.24, -0.24]].forEach(([a, b]) => mesh(face, cyl(0.018, 0.008, 0.018, 20), m.platinum, a, 0.003, b));
  return { g, on };
}

/* ---------- the red signal cable ---------- */
let pulseTex = null;
export function cable(points, { r = 0.016, seg = 260, repeat = 3 } = {}) {
  if (!pulseTex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 4;
    const x = c.getContext('2d'), l = x.createLinearGradient(0, 0, 256, 0);
    l.addColorStop(0, '#000'); l.addColorStop(0.62, '#000'); l.addColorStop(0.9, '#ffb3ae'); l.addColorStop(0.94, '#fff'); l.addColorStop(1, '#000');
    x.fillStyle = l; x.fillRect(0, 0, 256, 4);
    pulseTex = new THREE.CanvasTexture(c); pulseTex.wrapS = THREE.RepeatWrapping;
  }
  const tex = pulseTex.clone(); tex.repeat.set(repeat, 1); tex.needsUpdate = true;
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
  const geo = new THREE.TubeGeometry(curve, seg, r, 12);
  const mat = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.38, metalness: 0.1, emissive: 0xff8a84, emissiveMap: tex, emissiveIntensity: 1.3 });
  const g = new THREE.Mesh(geo, mat); g.castShadow = true;
  const total = geo.index.count;
  return { g, curve, draw(p) { geo.setDrawRange(0, Math.floor(total / 72 * Math.min(1, Math.max(0, p))) * 72); }, flow(t) { tex.offset.x = -t * 0.55; } };
}

/* ---------- the logo, solid ----------
   The same outlines as logo/av-logo.svg (tools/logo.mjs), 480 units tall. The swoosh is a chrome blade in front of the A. */
const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
const TOP = [[-104, 299, -52, 262, 34, 241, 118, 242], [118, 242, 246, 243, 330, 321, 480, 320], [480, 320, 552, 319.5, 612, 311, 664, 299]];
const LOW = [[-104, 299, -42, 281, 22, 273, 98, 277], [98, 277, 236, 284, 316, 359, 438, 362], [438, 362, 522, 364, 604, 341, 664, 299]];
const yAt = (segs, x) => { const s = segs.find(k => x <= k[6]) || segs[2]; let a = 0, b = 1; for (let i = 0; i < 24; i++) { const t = (a + b) / 2; bez(s[0], s[2], s[4], s[6], t) < x ? (a = t) : (b = t); } return bez(s[1], s[3], s[5], s[7], a); };
export function logo({ height = 1.3, depth = 0.24 } = {}) {
  const g = group(), k = height / 480, X = x => (x - 555) * k, Y = y => (480 - y) * k;
  const solid = (pts, mat) => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(X(x), Y(y)) : s.moveTo(X(x), Y(y)))); s.closePath();
    const b = 0.012, geo = new THREE.ExtrudeGeometry(s, { depth: depth - b * 2, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 5 });
    geo.translate(0, 0, -depth / 2 + b);
    return { geo, m: mesh(g, geo, mat) };
  };
  solid([[307, 0], [403, 0], [710.2, 480], [580, 480], [351, 122.2], [122, 480], [0, 480]],
    new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.34, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.6 }));
  // the V fades dark at both ends, as it is printed: the colour is mixed in the shader by height
  const red = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 0.75 });
  red.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y / ' + height.toFixed(4) + ';');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat hot = smoothstep(-0.02, 0.24, vH) * (1.0 - smoothstep(0.80, 1.02, vH));\ndiffuseColor.rgb = mix(vec3(0.045, 0.002, 0.004), vec3(0.95, 0.018, 0.018), hot);');
  };
  solid([[512, 0], [638, 0], [869, 361], [1100, 0], [1206, 0], [898.8, 480], [819.2, 480]], red);
  // the swoosh: a lens section swept along the printed curve
  const N = 150, S = 20, P = new Float32Array((N + 1) * S * 3), base = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = -104 + 768 * (0.5 - 0.5 * Math.cos(Math.PI * u)); const a = yAt(TOP, x), b = yAt(LOW, x); base.push([X(x), Y((a + b) / 2), Math.max(0.0008, (b - a) / 2 * k), u]); }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, c = a + S, d = b + S; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(idx);
  const sw = mesh(g, geo, new THREE.MeshStandardMaterial({ color: 0xe3e5e8, roughness: 0.16, metalness: 1, side: THREE.DoubleSide })); sw.frustumCulled = false;
  const wave = (t, amp = 1) => {
    for (let i = 0; i <= N; i++) {
      const [x, y, h, u] = base[i], env = Math.sin(Math.PI * u), dy = Math.sin(u * 7 - t * 1.5) * 0.014 * env * amp, z = depth / 2 + 0.05 + Math.sin(u * 6.2 - t * 1.1) * 0.012 * amp, turn = Math.sin(u * 5.2 - t * 0.9) * 0.5;
      for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, py = Math.sin(a) * h, pz = Math.cos(a) * Math.min(0.03, h * 0.62); const o = (i * S + j) * 3; P[o] = x; P[o + 1] = y + dy + py; P[o + 2] = z + pz + py * turn; }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  wave(0);
  return { g, wave, swoosh: sw };
}
