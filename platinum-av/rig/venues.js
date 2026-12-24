/* The four venues of the tour, each a cutaway model on its own floor. A venue is { g, mode, screen, items, view, live }.
   items: what can be clicked. at = where its button sits, w = how wide the camera frames it, from = which way it looks from. */
import * as THREE from './vendor/three.module.min.js';
import * as G from './gear.js';
const { V, mesh, group, K } = G;
const std = o => new THREE.MeshStandardMaterial(o);
/* the same settings give the same material: the builder redraws its room at every new size */
const seen = new Map(), keep = o => { const k = JSON.stringify(o); if (!seen.has(k)) seen.set(k, std(o)); return seen.get(k); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/* a floor slab and, for a room, its back and side walls */
export function room(g, { w = 16, d = 11, h = 5, floor = 0x8f8f94, wall = 0x5f5b58, back = -4.4, sides = true, rough = 0.5, panels = 0, trim = 0xd9dadd } = {}) {
  const f = mesh(g, box(w, 0.16, d), keep({ color: floor, roughness: rough, envMapIntensity: 0.7 }), 0, -0.081, back + d / 2); f.castShadow = false;
  if (!h) return;
  const wm = keep({ color: wall, roughness: 0.92, envMapIntensity: 0.42 }), tm = keep({ color: trim, roughness: 0.6 });
  mesh(g, box(w, h, 0.16), wm, 0, h / 2, back - 0.08);
  if (sides) for (const k of [-1, 1]) mesh(g, box(0.16, h, 3.4), wm, k * (w / 2 - 0.08), h / 2, back + 1.7).castShadow = false;
  mesh(g, box(w - 0.32, 0.16, 0.03), tm, 0, 0.08, back + 0.016); mesh(g, box(w + 0.02, 0.06, 0.2), tm, 0, h + 0.03, back - 0.08);
  if (panels) { const s = w / panels, parts = []; for (let i = 0; i < panels; i++) { const x = -w / 2 + s * (i + 0.5), pw = s * 0.74, ph = h * 0.66, y = h * 0.5; parts.push([box(pw, 0.035, 0.03), x, y + ph / 2, 0], [box(pw, 0.035, 0.03), x, y - ph / 2, 0], [box(0.035, ph, 0.03), x - pw / 2, y, 0], [box(0.035, ph, 0.03), x + pw / 2, y, 0]); } mesh(g, G.merge(parts), wm, 0, 0, back + 0.015); }
}
const kit = () => { const g = new THREE.Group(), lives = [], items = []; let n = 0;
  const put = (key, o, x, y, z, ry = 0, spot = null) => { o.g.position.set(x, y, z); o.g.rotation.y = ry; o.g.userData.item = key; g.add(o.g); if (o.live) { const i = n++; lives.push((t, c) => o.live(t, c, i)); } if (spot) items.push({ key, at: V(...spot.at), w: spot.w || 2.6, from: spot.from || V(0.25, 0.14, 1) }); return o; };
  return { g, put, items, live: (t, c) => { for (const f of lives) f(t, c); } }; };

export const VENUES = {
  live(tex) {
    const k = kit(), { g, put } = k; room(g, { w: 17, d: 13, h: 0, floor: 0x77787d, back: -5.6, rough: 0.9 });
    const deck = G.deck(10.4, 5.4, 1.1); deck.g.position.set(0, 0, -1.6); g.add(deck.g);
    const drape = std({ color: 0x121215, roughness: 0.98, envMapIntensity: 0.3 }), folds = []; for (let i = 0; i < 44; i++) folds.push([new THREE.CylinderGeometry(0.15, 0.15, 6.1, 8, 1), -5.6 + i * 0.26, 3.05, (i % 2) * 0.07]); mesh(g, G.merge(folds), drape, 0, 0, -4.62);
    for (const x of [-5.8, 5.8]) for (const z of [-4.2, 1.5]) { G.truss(g, V(x, 0.05, z), V(x, 6.3, z), 0.34); mesh(g, box(1, 0.06, 1), G.mats().top, x, 0.03, z); }
    const roof = group(g); roof.userData.item = 'truss'; for (const z of [-4.2, 1.5]) G.truss(roof, V(-6, 6.3, z), V(6, 6.3, z), 0.34); for (const x of [-5.8, 5.8]) G.truss(roof, V(x, 6.3, -4.2), V(x, 6.3, 1.5), 0.34);
    k.items.push({ key: 'truss', at: V(-3.1, 6.3, 1.5), w: 5, from: V(-0.2, 0.04, 1) });
    const led = put('led', G.ledWall(tex, 6.4, 0.35), 0, 1.1, -3.7, 0, { at: [-2.3, 4.2, -3.6], w: 7.4, from: V(0.12, 0.04, 1) });
    for (const s of [-1, 1]) { put('array', G.lineArray(7), s * 7.05, 6.1, 1.5, s * -0.08, s > 0 && { at: [7.05, 5, 1.9], w: 3, from: V(-0.5, -0.06, 1) }); G.truss(g, V(s * 5.8, 6.3, 1.5), V(s * 7.5, 6.3, 1.5), 0.3);
      for (const i of [0, 1]) put('sub', G.sub(), s * (6.7 + i * 0.8), 0, 1.7, 0, s < 0 && !i && { at: [-6.9, 0.55, 2.0], w: 3, from: V(0.1, 1.15, 1) }); }
    [-4.2, -2.5, -0.85, 0.85, 2.5, 4.2].forEach((x, i) => { put('mover', G.mover({ hung: true }), x, 6.1, 1.5, 0, i === 4 && { at: [2.5, 5.7, 1.6], w: 2.6, from: V(0.2, -0.12, 1) }); });
    [-4.3, -3.6, 3.6, 4.3].forEach(x => put('mover', G.mover(), x, 1.1, -3.2));
    const dr = G.drums(); dr.g.position.set(0, 1.1, -2.3); g.add(dr.g);
    put('mic', G.micStand(), 0, 1.1, 0.2, 0, { at: [0, 2.6, 0.25], w: 1.6, from: V(0.4, 0.1, 1) });
    [-2, 0, 2].forEach((x, i) => put('wedge', G.wedge(), x, 1.1, 0.72, 0, i === 0 && { at: [-2, 1.4, 0.7], w: 1.9, from: V(-0.3, 0.28, 1) }));
    G.crowd(g, { n: 80, w: 15, z0: 3.3, z1: 6.4 });
    return { ...k, mode: 'live', tint: 0xe3221f, screen: { c: V(0, 1.1 + led.c.y, -3.7), w: led.w, h: led.h }, view: { look: V(0, 3.15, -0.6), y: 0.13, w: 17.6, h: 8.1, tall: 9.4 } };
  },
  wedding(tex) {
    const k = kit(), { g, put } = k; room(g, { w: 16, d: 11.4, h: 5, floor: 0xa58a6c, wall: 0x665c55, panels: 7, rough: 0.42, trim: 0xe8dfd2 });
    const sc = put('screen', G.projScreen(tex, { w: 3.4, foot: 2.15, legs: false, projector: false }), 0, 0, -4.32, 0, { at: [-1.35, 3.6, -4.2], w: 4.8, from: V(-0.14, 0.02, 1) });
    put('dj', G.djBooth(), 0, 0, -2.9, 0, { at: [0, 0.98, -2.5], w: 3, from: V(0.35, 0.2, 1) });
    for (const s of [-1, 1]) put('speaker', G.K.speaker({ stand: 1.1 }), s * 1.95, 0, -2.85, s * -0.12, s > 0 && { at: [1.95, 1.75, -2.6], w: 2, from: V(-0.3, 0.05, 1) });
    [-6.9, -5.3, -3.9, -2.75, 2.75, 3.9, 5.3, 6.9].forEach((x, i) => put('uplight', G.uplightWash({ wall: 0.42, h: 4.2, w: 2 }), x, 0, -3.98, 0, i === 2 && { at: [-3.9, 0.45, -3.8], w: 3.4, from: V(0.2, 0.08, 1) }));
    put('dance', G.danceFloor(5.4, 4), 0, 0, 0.3, 0, { at: [0.7, 0.05, 0.9], w: 6.4, from: V(0.2, 0.5, 1) });
    put('booth', G.K.photoBooth(), 5.7, 0, -2.6, -0.4, { at: [5.7, 1.3, -2.4], w: 2.2, from: V(-0.35, 0.05, 1) });
    put('string', G.stringLights({ w: 15.4, d: 6, y: 4.75, rows: 5 }), 0, 0, 0.2, 0, { at: [2.6, 4.1, 0.2], w: 8.5, from: V(-0.12, 0.1, 1) });
    put('mic', G.micStand(), 1.35, 0, -1.7, 0, { at: [1.35, 1.3, -1.7], w: 1.9, from: V(-0.45, 0.12, 1) });
    [[-5.2, -1.2], [-4.9, 2.2], [-1.9, 4.9], [1.9, 4.9], [4.9, 2.2], [6, -0.2]].forEach(([x, z]) => G.roundTable(g, x, z));
    return { ...k, mode: 'reception', tint: 0xff9a4a, screen: { c: V(0, sc.c.y, -4.32), w: sc.w, h: sc.h }, view: { look: V(0, 2.15, -0.2), y: 0.36, w: 15.6, h: 7.2, tall: 9.4 } };
  },
  meeting(tex) {
    const k = kit(), { g, put } = k; room(g, { w: 16, d: 11.4, h: 5, floor: 0x6c6e75, wall: 0x9a9ca1, panels: 8, rough: 0.95 });
    put('stage', G.deck(11.4, 2.9, 0.4), 0, 0, -2.85);
    const led = put('led', G.ledWall(tex, 6, 0.3), 0, 0.4, -3.95, 0, { at: [-2, 3.2, -3.9], w: 6.8, from: V(0.1, 0.03, 1) });
    put('podium', G.K.podium(), -4.1, 0.4, -2.3, 0.22, { at: [-4.1, 1.5, -2.1], w: 2, from: V(0.4, 0.1, 1) });
    for (const x of [2.7, 4.3]) { const c = group(g, x, 0.4, -2.5, x > 3 ? -0.45 : 0.3), m = G.mats(); mesh(c, new THREE.CapsuleGeometry(0.2, 0.36, 6, 18), m.white, 0, 0.42, 0, 0, 0, Math.PI / 2); mesh(c, new THREE.CapsuleGeometry(0.16, 0.42, 6, 18), m.white, 0, 0.7, -0.24, 0.1, 0, Math.PI / 2); for (const s of [-1, 1]) mesh(c, new THREE.CapsuleGeometry(0.075, 0.4, 5, 12), m.white, s * 0.36, 0.56, 0, Math.PI / 2); mesh(c, new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), m.black, 0, 0.13, 0); }
    mesh(g, new THREE.CylinderGeometry(0.26, 0.26, 0.03, 32), G.mats().darkwood, 3.5, 0.86, -2.3); mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.45, 10), G.mats().black, 3.5, 0.63, -2.3);
    for (const s of [-1, 1]) put('speaker', G.K.speaker({ stand: 1.4 }), s * 6.3, 0, -1.9, s * -0.22, s > 0 && { at: [6.3, 2.05, -1.7], w: 2.2, from: V(-0.35, 0.04, 1) });
    put('tv', G.tv(tex), -6.2, 0, 0.9, 0.7, { at: [-6.1, 1.6, 1], w: 2.8, from: V(0.7, 0.06, 1) });
    put('camera', G.K.camera({ stand: 1.35, scale: 1.5 }), 0, 0, 1.6, Math.PI, { at: [0, 1.6, 1.6], w: 1.3, from: V(0.75, 0.16, -1) });
    put('board', G.soundDesk(), 6.1, 0, 3.2, 0.35, { at: [6.1, 1.05, 3.2], w: 2.4, from: V(-0.4, 0.55, 1) });
    G.chairRows(g, { rows: 6, cols: 7, z: 0.4, sz: 0.98 });
    return { ...k, mode: 'meeting', tint: 0xffffff, screen: { c: V(0, 0.4 + led.c.y, -3.95), w: led.w, h: led.h }, view: { look: V(0, 1.95, -0.2), y: 0.38, w: 15.6, h: 7, tall: 9.2 } };
  },
  church(tex) {
    const k = kit(), { g, put } = k; room(g, { w: 16, d: 11.4, h: 5.4, floor: 0x7b6550, wall: 0x8d8278, rough: 0.5, trim: 0xb08a63 });
    const slats = []; for (let i = 0; i < 40; i++) slats.push([box(0.09, 5.2, 0.07), -3.9 + i * 0.2, 2.6, 0]); mesh(g, G.merge(slats), G.mats().wood, 0, 0, -4.36);
    for (const z of [-3.4, -1]) { const p = []; for (const s of [-1, 1]) { p.push([box(0.2, 5.2, 0.2), s * 7.7, 2.6, 0], [box(8.05, 0.2, 0.2), s * 3.85, 6.05, 0, 0, 0, s * -0.215]); } mesh(g, G.merge(p), G.mats().darkwood, 0, 0, z); }
    put('stage', G.deck(11, 3, 0.55), 0, 0, -2.85);
    const sc = put('screen', G.projScreen(tex, { w: 4.4, foot: 2.05, legs: false, projector: false }), 0, 0, -4.22, 0, { at: [-1.7, 4.1, -4.1], w: 5.8, from: V(-0.1, 0.02, 1) });
    const pj = G.hungProjector(); pj.g.position.set(0, 4.85, -1); g.add(pj.g);
    for (const s of [-1, 1]) { const a = put('speaker', G.K.speaker(), s * 3.7, 3.55, -3.2, s * -0.2, s > 0 && { at: [3.7, 3.95, -3], w: 2.2, from: V(-0.25, -0.02, 1) }); a.g.rotation.x = 0.16; mesh(g, new THREE.CylinderGeometry(0.014, 0.014, 1.5, 8), G.mats().black, s * 3.7, 4.95, -3.3); }
    put('podium', G.K.podium(), 0, 0.55, -2, 0, { at: [0, 1.65, -1.8], w: 2, from: V(0.4, 0.1, 1) });
    put('mic', G.micStand(), 2, 0.55, -2.3, -0.2, { at: [2, 2.05, -2.3], w: 1.6, from: V(-0.3, 0.08, 1) }); put('mic', G.micStand(), 2.9, 0.55, -2.5, -0.3);
    [-1.6, 2.4].forEach((x, i) => put('wedge', G.wedge(), x, 0.55, -1.6, 0, !i && { at: [-1.6, 0.85, -1.6], w: 1.8, from: V(0.3, 0.3, 1) }));
    put('camera', G.K.camera({ stand: 1.55, scale: 1.6 }), -6.6, 0, 0.6, 2.4, { at: [-6.6, 1.85, 0.6], w: 1.5, from: V(0.9, 0.1, -0.7) });
    put('board', G.soundDesk(), 6.2, 0, 3.6, 0.35, { at: [6.2, 1.05, 3.6], w: 2.4, from: V(-0.4, 0.55, 1) });
    G.pews(g, { rows: 5, z: 0.6, w: 4.2 });
    return { ...k, mode: 'service', tint: 0xffc27a, screen: { c: V(0, sc.c.y, -4.22), w: sc.w, h: sc.h }, view: { look: V(0, 2.45, -0.4), y: 0.32, w: 15.6, h: 7.4, tall: 9.4 } };
  },
};
export const ORDER = ['live', 'wedding', 'meeting', 'church'];

/* the tour: you walk into each venue's screen and out of the next one's */
export function tour({ studio, frame, damp, io, clamp }) {
  const st = studio({ size: 10, ground: 0.26, fov: 27, light: [-6, 13, 9], map: 2048, far: 40 }), { scene, cam } = st; scene.add(cam);
  st.key.shadow.camera.far = 40; st.key.shadow.radius = 5; st.floor.position.y = -0.162;
  const pic = G.screenPicture(), list = ORDER.map(k => { const v = VENUES[k](pic.tex); scene.add(v.g); return v; });
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: pic.tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); cover.renderOrder = 99; cover.position.z = -1; cam.add(cover);
  const c = { color: new THREE.Color(0xe3221f), power: 1 }, tint = new THREE.Color(), look = V(0, 3, 0), dir = V(0, 0.1, 1), P = V(0, 0, 0), right = V(1, 0, 0), up = V(0, 1, 0);
  let sm = null, px = 0, py = 0, w = 16, h = 8, foc = null, fk = 0, cur = 0; const fl = V(0, 0, 0), fd = V(0, 0, 1); let fw = 3;
  const ray = new THREE.Raycaster(), out = { venue: 0, near: 0, spots: [] };
  return { ...st, list, out, all: () => list.forEach(v => { v.g.visible = true; }), focus(key) { foc = key; }, pick(nx, ny) {
      ray.setFromCamera({ x: nx, y: ny }, cam); for (const q of ray.intersectObject(list[cur].g, true)) { let o = q.object; while (o && !o.userData.item) o = o.parent; if (!o) return null; return list[cur].items.some(i => i.key === o.userData.item) ? o.userData.item : null; } return null;
    }, update(t, dt, s) {
      const N = list.length, still = s.progress === 0 && s.at != null, target = still ? s.at + 0.5 : clamp(s.progress ?? 0, 0, 0.9999) * N;
      sm = sm == null || still || Math.abs(target - sm) > 1.6 ? target : damp(sm, target, 9, dt);
      const i = Math.min(N - 1, Math.floor(sm)), f = sm - i, v = list[i]; cur = i;
      list.forEach((o, j) => { o.g.visible = j === i; });
      const near = Math.max(i > 0 ? 1 - clamp(f / 0.3) : 0, i < N - 1 ? 1 - clamp((1 - f) / 0.3) : 0), pull = io(1 - near), narrow = s.aspect < 1;
      const wake = io((s.age - 0.3) / 1.6); c.power = wake * (0.4 + 0.6 * pull); c.color.lerp(tint.set(v.tint), 1 - Math.exp(-6 * dt)); if (still) c.color.set(v.tint);
      v.live(t, c); pic.paint(t, v.mode, clamp((pull - 0.55) / 0.35));
      px = damp(px, s.pointer.x, 4, dt); py = damp(py, s.pointer.y, 4, dt);
      const pan = clamp((f - 0.5) * 2, -1, 1), a = pan * 0.3 * pull + px * 0.06 + Math.sin(t * 0.2) * 0.025;
      // in the wide view: a slow walk round the front; on a phone the view also slides across the room
      const W = narrow ? v.view.tall : v.view.w, H = v.view.h;
      dir.set(Math.sin(a), v.view.y * pull - py * 0.025, Math.cos(a)); look.copy(v.view.look); if (narrow) look.x += pan * 2.4 * pull;
      look.lerp(v.screen.c, 1 - pull); const cw = Math.min(v.screen.w, v.screen.h * s.aspect) * 0.98, ch = cw / s.aspect;
      w = Math.exp(Math.log(cw) + (Math.log(W) - Math.log(cw)) * pull); h = ch + (H - ch) * pull;
      const it = foc && v.items.find(q => q.key === foc); fk = damp(fk, it ? 1 : 0, 5, dt); if (still) fk = 0;
      if (it) { fl.lerp(it.at, fk < 0.02 ? 1 : 1 - Math.exp(-7 * dt)); fd.lerp(it.from, fk < 0.02 ? 1 : 1 - Math.exp(-7 * dt)); fw = damp(fk < 0.02 ? it.w : fw, it.w, 7, dt); }
      if (fk > 0.002) { const e = io(fk), W2 = fw * (narrow ? 1.15 : 1.9), H2 = fw * (narrow ? 1.7 : 1.05); look.lerp(P.copy(fl).add(narrow ? V(0, -fw * 0.42, 0) : V(fw * 0.42, 0, 0)), e); dir.lerp(P.copy(fd).normalize(), e); w = Math.exp(Math.log(w) * (1 - e) + Math.log(W2) * e); h += (H2 - h) * e; }
      frame(cam, s.aspect, look, dir, w, h);
      const ch2 = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), cw2 = ch2 * s.aspect, big = Math.max(ch2, cw2 * 9 / 16) * 1.002; cover.scale.set(big * 16 / 9, big, 1);
      cover.material.opacity = 1 - clamp((pull - 0.05) / 0.16); cover.visible = cover.material.opacity > 0.004;
      cam.updateMatrixWorld(); out.venue = i; out.near = near; out.focus = fk; out.spots = v.items.map(q => { P.copy(q.at).project(cam); return { key: q.key, x: (P.x + 1) / 2, y: (1 - P.y) / 2, on: P.z < 1 && Math.abs(P.x) < 0.97 && Math.abs(P.y) < 0.94 }; });
      st.floor.visible = pull > 0.05;
    } };
}
