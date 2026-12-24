/* The setup builder's room: takes a plan (layout.js) and a list of { id, key, x, z, ry } and shows them. The page (rig/setup.js) owns the list. */
import * as THREE from './vendor/three.module.min.js';
import * as G from './gear.js';
import { room } from './venues.js';
import { SIZE0, plan, onStage } from './layout.js';
const { V, mesh, group, K } = G;
const std = o => new THREE.MeshStandardMaterial(o);

const HEDGE = std({ color: 0x3f5338, roughness: 1, envMapIntensity: 0.45 }), GREEN = std({ color: 0x2f3e2b, roughness: 1, envMapIntensity: 0.4 }), LEAF = new THREE.IcosahedronGeometry(0.24, 1);
const shellOf = (g, p, o) => room(g, { w: p.W, d: p.D, h: p.H, back: p.back, ...o });
const ROOMS = {
  ballroom(g, p) { shellOf(g, p, { floor: 0xa58a6c, wall: 0x665c55, panels: Math.round(p.W / 2.4), rough: 0.42, trim: 0xe8dfd2 }); if (p.tables.length) G.roundTables(g, p.tables); },
  meeting(g, p) { shellOf(g, p, { floor: 0x6c6e75, wall: 0x85878d, panels: Math.round(p.W / 2.05), rough: 0.95 }); if (p.chairs.rows) G.chairRows(g, p.chairs); },
  outdoor(g, p) { shellOf(g, p, { floor: 0x7d8a63, rough: 1 }); let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, at = []; for (let i = 0; i < p.W * 29; i++) at.push([(r() - 0.5) * (p.W - 0.4), 0.2 + r() * 2.5, -4.35 + (r() - 0.5) * 0.55, r() * 6, 0.7 + r() * 0.7, r() * 3]); G.many(g, LEAF, HEDGE, at); mesh(g, new THREE.BoxGeometry(p.W - 0.3, 2.6, 0.4), GREEN, 0, 1.3, -4.4); },
  church(g, p) { shellOf(g, p, { floor: 0x7b6550, wall: 0x7d736a, rough: 0.5, trim: 0xb08a63 }); const n = Math.min(36, Math.floor((p.W - 1) / 0.2)), s = []; for (let i = 0; i < n; i++) s.push([new THREE.BoxGeometry(0.09, p.H - 0.2, 0.06), (i - (n - 1) / 2) * 0.2, p.H / 2 - 0.05, 0]); mesh(g, G.merge(s), G.mats().wood, 0, 0, -4.17); if (p.pews.rows) G.pews(g, p.pews); },
};
const USUAL = plan('ballroom', SIZE0);
const MAKE = {
  speaker: () => K.speaker({ stand: 1.05 }), sub: G.sub, array: G.arrayTower, mic: G.micStand, wedge: G.wedge, board: G.soundDesk, led: t => G.ledWall(t, 4.8, 0.45), screen: t => G.projScreen(t, { w: 3.05, foot: 0.95 }), tv: G.tv,
  camera: () => K.camera({ stand: 1.3, scale: 1.5 }), uplight: (t, p) => G.uplightWash({ wall: 0.42, h: p.wash, w: 1.9 }), mover: G.mover, truss: (t, p) => G.trussArch(p.truss.w, p.truss.h), string: (t, p) => G.stringLights(p.string), dj: G.djBooth, booth: K.photoBooth, dance: (t, p) => G.danceFloor(p.dance.w, p.dance.d), stage: (t, p) => G.deck(p.stage.w, p.stage.d, p.stage.h), podium: K.podium,
};
/* the pieces that come in the room's own size; a new cut means a new model */
const CUT = { stage: p => [p.stage.w, p.stage.d], truss: p => [p.truss.w, p.truss.h], string: p => [p.string.w, p.string.d, p.string.y], dance: p => [p.dance.w, p.dance.d], uplight: p => [p.wash] }, cut = (k, p) => CUT[k] ? CUT[k](p).map(v => v.toFixed(2)).join() : '';
const scrap = g => g.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.isMesh) m.geometry.dispose(); });

/* width, depth and height written along the edges while the size is being set */
function rulers(scene) {
  const g = group(scene), ink = new THREE.MeshBasicMaterial({ color: 0x121214, transparent: true, toneMapped: false, depthTest: false }), bar = new THREE.BoxGeometry(1, 1, 1), sides = {};
  for (const k of ['w', 'd', 'h']) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })), line = [0, 1, 2].map(() => { const m = new THREE.Mesh(bar, ink); m.renderOrder = 9; g.add(m); return m; }); s.renderOrder = 10; g.add(s); sides[k] = { c, t, s, line, ft: 0 }; }
  g.visible = false;
  return { g, show(v) { g.visible = v > 0.01; ink.opacity = v; for (const k in sides) sides[k].s.material.opacity = v; }, set(p, k, big) {
    const run = { w: [V(-p.hw, 0, p.front + 0.35 * k), V(p.hw, 0, p.front + 0.35 * k)], d: [V(p.hw + 0.35 * k, 0, p.back), V(p.hw + 0.35 * k, 0, p.front)], h: [V(-p.hw - 0.35 * k, 0, p.back), V(-p.hw - 0.35 * k, p.H, p.back)] }, th = 0.035 * k, tick = 0.3 * k;
    for (const a in sides) { const { c, t, s, line } = sides[a], [from, to] = run[a], mid = from.clone().add(to).multiplyScalar(0.5), len = from.distanceTo(to), up = a === 'h', on = !(up && p.open); s.visible = on; line.forEach(m => { m.visible = on; }); if (!on) continue;
      line[0].position.copy(mid); line[0].scale.set(a === 'w' ? len : th, up ? len : th, a === 'd' ? len : th);
      [from, to].forEach((e, i) => { line[i + 1].position.copy(e); line[i + 1].scale.set(a === 'w' ? th : tick, th, a === 'w' ? tick : th); });
      s.position.copy(mid); s.scale.set(1.6 * k * big, 0.6 * k * big, 1);
      if (sides[a].ft !== p.size[a]) { sides[a].ft = p.size[a]; const x = c.getContext('2d'); x.clearRect(0, 0, 256, 96); x.fillStyle = '#121214'; x.beginPath(); x.roundRect(14, 8, 228, 80, 20); x.fill(); x.fillStyle = '#fff'; x.font = '700 52px Archivo, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${p.size[a]} ft`, 128, 51); t.needsUpdate = true; } }
  } };
}
const RING = { led: 2.6, screen: 1.9, dj: 1.3, board: 1, array: 0.95, tv: 0.95, string: 0 };

/* one piece alone, for the pictures in the list (tools/stills.mjs) */
export function thumb({ studio, frame }, key) {
  const st = studio({ size: 6, ground: 0.16, fov: 22, light: [-3, 7, 6] }), pic = G.screenPicture(), o = key === 'string' ? G.stringLights({ w: 2.6, d: 0.9, y: 1.6, rows: 2 }) : MAKE[key](pic.tex, USUAL), c = { color: new THREE.Color(0xe3221f), power: 1 }; st.scene.add(o.g); if (key === 'camera') o.g.rotation.y = 0.5;
  if (key === 'uplight') { const w = mesh(st.scene, new THREE.BoxGeometry(2, 2.2, 0.08), std({ color: 0x1a1a1d, roughness: 0.95 }), 0, 1.1, -0.47); w.castShadow = false; }
  const b = new THREE.Box3(); o.g.updateMatrixWorld(true); o.g.traverse(m => { if (m.isMesh && m.material.blending !== THREE.AdditiveBlending && m.renderOrder < 4) b.expandByObject(m); });
  if (key === 'uplight') b.set(V(-1, 0, -0.5), V(1, 2.2, 0.3)); if (key === 'camera' || key === 'mic') b.min.y = 0.95; if (key === 'mover') b.max.y = 0.9;
  const s3 = b.getSize(V(0, 0, 0)), mid = b.getCenter(V(0, 0, 0));
  return { ...st, update(t, dt, s) { pic.paint(t); o.live?.(t, c, 0); if (o.pic) o.pic.paint?.(t); frame(st.cam, s.aspect, mid, V(-0.42, 0.3, 1), (s3.x + s3.z * 0.45) * 1.2, (s3.y + s3.z * 0.3) * 1.22); } };
}

export function builder({ studio, frame, damp, io, out, clamp }) {
  const st = studio({ size: 8.5, ground: 0.24, fov: 27, light: [-5, 11, 8], map: 2048 }), { scene, cam } = st; st.key.shadow.camera.far = 34; st.key.shadow.radius = 4; st.floor.position.y = -0.162;
  const pic = G.screenPicture(), c = { color: new THREE.Color(0xe3221f), power: 1 }, shells = {}, on = new Map(), white = new THREE.Color(0xffffff);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 72), new THREE.MeshBasicMaterial({ color: 0xe3221f, transparent: true, toneMapped: false, depthTest: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 8; ring.visible = false; scene.add(ring);
  let shell = null, p = USUAL, k = 1, shut = '', focus = null, see = 0, see0 = 0, first = true, size = 0, list = [], now = 0, sel = null, dark = 0, want = 0, yaw = 0, pitch = 0.36, zoom = 1, ty = 0, tp = 0.36, tz = 1, calm = false;
  const poles = group(scene), marks = rulers(scene), look = V(0, 1.55, -0.3), aim = V(0, 0, 0), sun = st.key.position.clone(); poles.visible = false;
  const has = k => list.find(o => o.key === k), key0 = st.key.intensity, env0 = scene.environmentIntensity;
  // how far back the camera stands for a room, against the usual one: far enough for the back wall and the front corners
  const mid = q => V(0, 0.337 * (q.H || 4.6), q.back + q.D * 0.4), DIR = V(0, 0.36, 1).normalize(), UP = V(0, DIR.z, -DIR.y), need = (q, aspect) => { const t = Math.tan(cam.fov * Math.PI / 360), m = mid(q); let far = 0; for (const [y, z] of [[q.H || 4.2, q.back], [0, q.back], [0, q.front]]) { const v = V(q.hw, y, z).sub(m); far = Math.max(far, v.dot(DIR) + Math.max(q.hw / (t * aspect), Math.abs(v.dot(UP)) / t)); } return far; };
  const lift = o => onStage(o, has('stage'), p) ? p.stage.h : 0, wide = key => key === 'stage' ? p.stage.w / 2 + 0.3 : key === 'truss' ? p.truss.w / 2 + 0.4 : key === 'dance' ? p.dance.w / 2 + 0.3 : RING[key] ?? 0.55;
  const hangs = o => o.key === 'mover' && has('truss') && Math.abs(o.x - has('truss').x) < p.truss.w / 2 - 0.2 ? has('truss') : null;
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(V(0, 1, 0), 0), P = V(0, 0, 0);
  const at = (nx, ny) => { ray.setFromCamera({ x: nx, y: ny }, cam); return ray; };
  const api = {
    plan(q) { p = q; api.name = q.room; shut = `${q.W}|${q.D}|${q.H}`; },
    sync(l) { list = l; const ids = new Set(l.map(o => o.id)); st.key.shadow.needsUpdate = true; for (const [id, e] of on) if (!ids.has(id) && !e.gone) { e.gone = now; }
      l.forEach((o, i) => { if (on.has(o.id)) { const e = on.get(o.id); e.o = o; if (e.cut !== cut(o.key, p)) { e.spin.remove(e.m.g); scrap(e.m.g); e.m = MAKE[o.key](pic.tex, p); e.spin.add(e.m.g); e.cut = cut(o.key, p); } return; } const m = MAKE[o.key](pic.tex, p), g = group(scene); const spin = group(g); spin.add(m.g); g.userData.id = o.id; g.position.set(o.x, lift(o), o.z); g.rotation.y = o.ry; on.set(o.id, { o, g, spin, m, i, cut: cut(o.key, p), born: now + (o.wait || 0), y: lift(o) }); }); },
    select(id) { sel = id; }, color(h) { c.color.set(h); }, dark(v) { want = v ? 1 : 0; }, orbit(dx, dy) { ty = clamp(ty + dx, -1.15, 1.15); tp = clamp(tp + dy, 0.1, 1.1); }, zoom(f) { tz = clamp(tz * f, 0.45 / Math.max(1, k), 1.15); }, focus(id) { focus = list.find(o => o.id === id) ? { ...list.find(o => o.id === id) } : null; }, measure(v) { see = v ? 1 : 0; }, calm(v) { calm = v; },
    pick(nx, ny) { at(nx, ny); const hit = ray.intersectObjects([...on.values()].filter(e => !e.gone && !['stage', 'dance', 'string'].includes(e.o.key)).map(e => e.g), true)[0] || ray.intersectObjects([...on.values()].filter(e => !e.gone).map(e => e.g), true)[0]; let o = hit?.object; while (o && o.userData.id == null) o = o.parent; return o ? o.userData.id : null; },
    floor(nx, ny, h = 0) { plane.constant = -h; return at(nx, ny).ray.intersectPlane(plane, P) ? { x: P.x, z: P.z } : null; }, lift,
  };
  const out2 = {};
  function enter(q) {
    let g = shells[q.room]; const now = `${q.W}|${q.D}|${q.H}`; if (!g || g.shut !== now) { if (g) { scene.remove(g); scrap(g); } g = shells[q.room] = group(scene); g.shut = now; ROOMS[q.room](g, q); }
    if (shell && shell !== g) shell.visible = false; shell = g; g.visible = true; const w = `${q.W}|${q.D}`; if (poles.shut !== w) { poles.shut = w; scrap(poles); poles.clear(); G.stringPoles(poles, q.string); poles.position.z = q.string.z; }
    // the light and the ground reach as far as the room does
    const r = Math.max(1, q.W / USUAL.W, q.D / USUAL.D), sc = st.key.shadow.camera; st.key.position.copy(sun).multiplyScalar(r); Object.assign(sc, { left: -8.5 * r, right: 8.5 * r, top: 8.5 * r, bottom: -8.5 * r, far: 34 * r }); sc.updateProjectionMatrix(); st.floor.scale.setScalar(r); st.key.target.position.set(0, 0, Math.max(0, q.front - USUAL.front) / 2); st.key.position.z += st.key.target.position.z; st.key.shadow.needsUpdate = true;
  }
  return { ...st, api, out: out2, all() { for (const r of Object.keys(ROOMS)) enter(plan(r, p.size)); }, update(t, dt, s) {
    if (api.name && (shell !== shells[api.name] || shell?.shut !== shut)) enter(p);
    now = t; const k0 = calm ? 1 : 1 - Math.exp(-7 * dt); yaw += (ty - yaw) * k0; pitch += (tp - pitch) * k0; zoom += (tz - zoom) * k0; dark += (want - dark) * (calm ? 1 : 1 - Math.exp(-5 * dt));
    scene.environmentIntensity = env0 * (1 - 0.74 * dark); st.key.intensity = key0 * (1 - 0.88 * dark); c.power = 0.75 + 0.6 * dark; pic.paint(t, { ballroom: 'reception', meeting: 'meeting', church: 'service' }[api.name] || 'live', 1);
    const hang = p.truss.h - 0.18; for (const [id, e] of on) {
      if (e.gone) { const f = clamp((t - e.gone) / 0.22); e.g.scale.setScalar(Math.max(0.001, 1 - f)); if (f >= 1 || calm) { scene.remove(e.g); on.delete(id); } continue; }
      const a = calm ? 1 : clamp((t - e.born) / 0.62), b = a >= 1 ? 1 : 1 + 2.2 * Math.pow(a - 1, 3) + 1.2 * Math.pow(a - 1, 2);   // a small overshoot as it lands
      const o = e.o, tr = hangs(o); e.y = calm ? lift(o) : damp(e.y, tr ? hang : lift(o), 10, dt); if (calm && tr) e.y = hang;
      e.g.visible = t >= e.born || calm; e.g.scale.setScalar(Math.max(0.001, b)); e.g.position.set(damp(e.g.position.x, o.x, calm ? 99 : 22, dt), e.y + (1 - out(a)) * 0.9, damp(e.g.position.z, tr ? tr.z : o.z, calm ? 99 : 22, dt)); e.g.rotation.y = damp(e.g.rotation.y, o.ry, calm ? 99 : 14, dt); e.spin.rotation.x = tr ? Math.PI : 0;
      e.m.live?.(t, c, e.i); if (e.m.pic) e.m.pic.paint(t); if (e.m.cone) e.m.cone.position.z = Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.9)), 6) * 0.012; if (e.m.pan) e.m.pan.rotation.y = Math.sin(t * 0.5) * 0.5;
    }
    poles.visible = !!has('string') && api.name === 'outdoor';
    const e = sel != null && on.get(sel); ring.visible = !!e && !e.gone && RING[e.o.key] !== 0; if (e) { const r = wide(e.o.key); ring.scale.setScalar(r); ring.position.set(e.g.position.x, (hangs(e.o) ? hang : e.y) + 0.03, e.g.position.z); P.set(e.g.position.x, e.y + (hangs(e.o) ? -0.6 : 0), e.g.position.z).project(cam); out2.sel = { x: (P.x + 1) / 2, y: (1 - P.y) / 2 }; } else out2.sel = null;
    const narrow = s.aspect < 1.1; k = need(p, s.aspect) / need(USUAL, s.aspect); size = size ? size + (k - size) * k0 : k; see0 += (see - see0) * k0; marks.show(see0); if (marks.g.visible) marks.set(p, Math.max(0.7, k), clamp(760 / s.cw, 1, 1.9));   // the labels stay readable on a phone
    // zoomed in, the view turns to the piece that is picked
    aim.copy(mid(p)); if (focus) aim.lerp(P.set(focus.x, 0.9, focus.z), clamp((1 - zoom) / 0.4)); look.lerp(aim, first ? 1 : k0); first = false; const near = zoom + (Math.max(zoom, 1.16) - zoom) * see0;   // measuring: step back until every edge is in view
    cam.far = 60 * Math.max(1, size); frame(cam, s.aspect, look, V(Math.sin(yaw), pitch, Math.cos(yaw)), (narrow ? 14.6 : 16.4) * near * size, 7.3 * near * size);
  } };
}
