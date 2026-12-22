/* The main street: one long model the camera travels along as the page scrolls.
   Four stops. A stop is { view, items }: items are the parts a visitor can tap (at = where the button sits,
   w = how much the close-up shows, from = where it looks from). Words and links live in js/home.js. */
import * as K from './kit.js';
import { desktop, phonePage, phoneBooking, phoneMap, loadPictures } from './screens.js';
const { THREE, V, mesh, group, box, rbox, many, mats, clamp, io, damp } = K;

/* the far ground fades into this; css/home.css paints the same colour at the horizon */
const SKY = 0xe9edf0, FAR = -52;
const site = (name, w, h, o) => { const t = K.canvasTex(w, h, () => {}), draw = () => { desktop(t.ctx, w, name, { pages: 6, brand: true, booking: true, ...o }); t.needsUpdate = true; }; draw(); return { t, draw }; };
const tall = (fn, name, o) => { const t = K.canvasTex(585, 1218, () => {}), draw = () => { fn(t.ctx, 585, name, { brand: true, booking: true, ...o }); t.needsUpdate = true; }; draw(); return { t, draw }; };
const photo = (src, r) => { const t = new THREE.TextureLoader().load(new URL(src, import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function street({ studio, frame }, { snow = false } = {}) {
  const st = studio({ size: 14, ground: 0.2, fov: 27, light: [-7, 13, 10], map: 2048, far: 52 }), { scene, cam, key } = st, m = mats(), g = group(scene);
  scene.fog = new THREE.Fog(SKY, 30, 62); m.warm.fog = false;
  key.shadow.radius = 4; st.floor.position.y = -0.34;
  /* ---- the ground, in one strip ---- */
  const strip = (x0, x1, z0, z1, mat, y = 0, h = 0.32) => { const w = x1 - x0, d = z1 - z0, s = mesh(g, box(w, h, d), mat, (x0 + x1) / 2, y - h / 2, (z0 + z1) / 2); s.castShadow = false; return s; };
  const walk = m.walk.clone(); walk.map = m.walk.map.clone(); walk.map.repeat.set(44, 37); walk.map.needsUpdate = true; strip(-40, 26.4, FAR, 3.2, walk);
  const X0 = -40, X1 = 100; strip(X0, X1, 3.42, 16, m.road, -0.12, 0.2); strip(X0, X1, 3.2, 3.42, m.stone, 0.01); const dash = []; for (let x = X0 + 1.2; x < X1; x += 2.6) dash.push([x, -0.115, 6.0]); many(g, box(1.3, 0.012, 0.11), m.white, dash, false).frustumCulled = false;
  const lawn = new THREE.MeshStandardMaterial({ map: K.canvasTex(512, 256, (x) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#7fa35f' : '#6f9552'; x.fillRect(i * 43, 0, 43, 256); } for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() > 0.5 ? '40,70,25' : '190,215,140'},.13)`; x.fillRect(Math.random() * 512, Math.random() * 256, 1.5, 4); } }), roughness: 1, envMapIntensity: 0.6 }); lawn.map.wrapS = lawn.map.wrapT = THREE.RepeatWrapping; lawn.map.repeat.set(1, 4); strip(26.4, 45.4, FAR, 3.2, lawn);
  const turf = new THREE.MeshStandardMaterial({ map: K.canvasTex(1024, 640, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#3f7a45' : '#478550'; x.fillRect(i * 128, 0, 128, 640); } x.fillStyle = '#f4f6f0'; for (let i = 0; i < 8; i++) x.fillRect(i * 128 + 60, 0, 7, 640); for (let i = 0; i < 40; i++) for (const y of [180, 460]) x.fillRect(i * 25.6 + 10, y, 4, 22); x.font = '800 70px "Inter Tight", sans-serif'; x.textAlign = 'center'; [[1, '3'], [3, '4'], [5, '5']].forEach(([k, n]) => { x.fillText(n, 128 * k + 63 - 30, 590); x.fillText('0', 128 * k + 63 + 31, 590); }); }), roughness: 1, envMapIntensity: 0.55 }); strip(45.4, 66, -10, 3.2, turf); strip(45.4, X1, FAR, -10, new THREE.MeshStandardMaterial({ color: 0x5f8f57, roughness: 1, envMapIntensity: 0.6 }), -0.004); strip(66, X1, -10, 3.2, new THREE.MeshStandardMaterial({ color: 0x5f8f57, roughness: 1, envMapIntensity: 0.6 }), -0.004);
  strip(28.95, 30.95, -4.4, 3.2, m.concrete, 0.012);

  /* ---- 1. three shops: the front window is the website ---- */
  const S = [site('barber', 1008, 630), site('bakery', 1120, 700), site('build', 1008, 630)];
  const a = K.shop(g, { x: -5.7, w: 5.3, h: 6.3, walls: 'brick', name: 'BARBER', tex: S[0].t, awning: [0x8f2f1f, 0xf4efe6], signBg: '#1b1512', font: '900 0.62em "Inter Tight", sans-serif', spacing: 0.1, floor2: true, snow });
  const b = K.shop(g, { x: 0.15, w: 5.9, h: 4.75, walls: 'cream', name: 'Bakery', tex: S[1].t, awning: [0x4a1f33, 0xfbf6f1], signBg: '#fbf6f1', signFg: '#4a1f33', font: 'italic 400 0.8em Georgia, serif', snow, door: -1 });
  const c = K.shop(g, { x: 5.95, w: 5.3, h: 6.2, walls: 'grey', name: 'HOME REPAIR', tex: S[2].t, awning: [0x1f4e79, 0xf4f3f0], signBg: '#f3f5f7', signFg: '#13202e', font: '700 0.54em "Familjen Grotesk", sans-serif', spacing: 0.03, floor2: true, snow });
  const near = tall(phoneMap, 'bakery'), ph1 = K.phone(near.t, 3.5); ph1.g.position.set(10.55, 0.06, 1.35); ph1.g.rotation.y = -0.2; g.add(ph1.g); mesh(g, rbox(2.3, 0.1, 0.9, 0.03), m.ink, 10.55, 0.05, 1.35, 0, -0.2);
  const mark = K.pin(1.15); g.add(mark); mark.position.set(0.15, 5.7, -0.4);
  K.lamp(g, -2.75, 2.5, { snow }); K.lamp(g, 8.55, 2.5, { snow }); K.planter(g, -3.35, 0.62, snow); K.planter(g, 3.35, 0.62, snow); K.bench(g, 3.9, 2.2); K.tree(g, -9.6, 1.0, 1.15, snow); K.tree(g, 12.6, -2.6, 1.3, snow); K.tree(g, -12.4, -3, 1.5, snow);
  /* ---- 2. the detail garage ---- */
  K.garage(g, { x: 18.3, snow }); strip(14.3, 20.0, 0.0, 3.3, m.concrete, 0.014); const cr = K.car(); cr.g.position.set(17.0, 0.016, 1.15); cr.g.rotation.y = -0.16; g.add(cr.g);
  const book = tall(phoneBooking, 'detail'), ph2 = K.phone(book.t, 3.3); ph2.g.position.set(22.9, 0.06, 1.7); ph2.g.rotation.y = -0.24; g.add(ph2.g); mesh(g, rbox(2.2, 0.1, 0.9, 0.03), m.ink, 22.9, 0.05, 1.7, 0, -0.24);
  mesh(g, K.cyl(0.17, 0.32, 0.2), m.orange, 14.1, 0.18, 2.3); mesh(g, new THREE.TorusGeometry(0.19, 0.012, 8, 24, Math.PI), m.steel, 14.1, 0.34, 2.3); K.tree(g, 24.9, -1.2, 1.2, snow);
  /* ---- 3. Ideal Lawncare: a real client's site beside a finished lawn ---- */
  K.house(g, { x: 31.3, z: -4.6, snow }); K.hedge(g, 34.0, -3.9, 2.4, snow); K.tree(g, 26.9, -5.4, 1.5, snow); K.tree(g, 44.2, -6.0, 1.75, snow); K.tree(g, 41.4, -11, 1.9, snow); K.tree(g, 36.8, -12, 1.7, snow);
  const l1 = K.laptop(photo('../assets/work/ideal-lawncare-book-desktop.jpg'), 5.3, 0.16); l1.g.position.set(38.9, 0.02, 0.2); l1.g.rotation.y = -0.2; g.add(l1.g);
  const mw = K.mower(); mw.g.position.set(33.7, 0, 1.2); mw.g.rotation.y = 0.16; mw.g.scale.setScalar(1.35); g.add(mw.g); K.signpost(g, 28.2, 1.3, ['Kennewick', 'Pasco', 'Richland']);
  const rail = []; for (let x = 26.8; x < 45.3; x += 0.32) rail.push([x, 0.55, -9.4]); many(g, box(0.2, 1.1, 0.04), m.white, rail); mesh(g, K.merge([[box(18.4, 0.07, 0.05), 36, 0.3, -9.45], [box(18.4, 0.07, 0.05), 36, 0.85, -9.45]]), m.white);
  /* ---- 4. Pyn Visuals: a real client's site on the field ---- */
  K.goalpost(g, 51.2, -6.8); K.floodlight(g, 47.4, -8.4, 0.35); K.floodlight(g, 64.2, -8.4, -0.35);
  const l2 = K.laptop(photo('../assets/work/pyn-visuals-desktop.jpg'), 5.3, 0.16); l2.g.position.set(58.6, 0.02, 0.1); l2.g.rotation.y = -0.2; g.add(l2.g); const pc = K.photoCam(g, 53.0, 1.5, 0.35, 1.45);
  const cones = []; for (let i = 0; i < 5; i++) cones.push([48.2 + i * 0.95, 0.17, 2.3 - i * 0.12]); many(g, K.merge([[K.cyl(0.15, 0.34, 0.03, 18)], [box(0.36, 0.03, 0.36), 0, -0.155, 0]]), m.orange, cones);

  for (const [x, z, k] of [[48, -20, 2.2], [52.5, -23, 2.5], [57, -21, 2.3], [61.5, -22, 2.4], [66, -20, 2.2], [70, -18, 2.3], [45.6, -15, 1.9]]) K.tree(g, x, z, k, snow);

  /* ---- winter: lights along the eaves and falling snow (SITE.holidayMode) ---- */
  let bulbs = [], flakes = null;
  if (snow) {
    for (const [p, q, n] of [[[-8.3, 6.22, 0.32], [-3.1, 6.22, 0.32], 26], [[-2.8, 4.67, 0.32], [3.1, 4.67, 0.32], 29], [[3.35, 6.12, 0.32], [8.55, 6.12, 0.32], 26], [[14.05, 4.42, 0.18], [22.5, 4.42, 0.18], 40], [[28, 3.32, -4.1], [34.6, 3.32, -4.1], 32]]) bulbs.push(K.lightsOn(g, p, q, n));
    const N = 520, P = new Float32Array(N * 3), D = []; for (let i = 0; i < N; i++) { P.set([(Math.random() - 0.5) * 30, Math.random() * 11, -5 + Math.random() * 14], i * 3); D.push([0.45 + Math.random() * 0.75, Math.random() * 6.3, 0.2 + Math.random() * 0.5]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const dot = K.canvasTex(32, 32, (x) => { const r = x.createRadialGradient(16, 16, 2, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(0.5, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(236,240,246,0)'); x.fillStyle = r; x.fillRect(0, 0, 32, 32); });
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size: 0.13, transparent: true, depthWrite: false, toneMapped: false })); pts.frustumCulled = false; scene.add(pts); flakes = { pts, P, D };
  }

  const it = (k, at, w, from = V(0.1, 0.12, 1)) => ({ key: k, at, w, from });
  const list = [
    { x: 1.75, y: 3.2, w: 21, h: 9.7, tall: 7.2, tx: 0.9, ty: 1.9, lift: 0.17, items: [it('website', b.window.clone(), 4.4), it('brand', a.sign.clone(), 4.2), it('maps', V(10.55, 2.5, 1.5), 3.4, V(-0.2, 0.1, 1)), it('pages', c.window.clone(), 4.2)] },
    { x: 19.0, y: 1.95, w: 14.6, h: 6.4, tall: 6.4, tx: 18.4, ty: 1.5, lift: 0.15, items: [it('booking', V(22.9, 2.1, 1.85), 3.2, V(-0.24, 0.1, 1)), it('estimator', V(17.6, 1.1, 2.1), 4.6, V(0.2, 0.18, 1))] },
    { x: 35.0, y: 2.1, w: 18.4, h: 7.2, tall: 7.4, tx: 37.9, ty: 1.6, lift: 0.17, items: [it('ideal', V(38.7, 2.1, -1.3), 5.8, V(-0.2, 0.14, 1)), it('lawnprice', V(33.7, 0.9, 1.4), 3.4, V(0.2, 0.3, 1)), it('cities', V(28.2, 2.3, 1.5), 3.2, V(0.25, 0.1, 1))] },
    { x: 56.0, y: 2.4, w: 18, h: 7.6, tall: 7.4, tx: 57.6, ty: 1.6, lift: 0.16, items: [it('pyn', V(58.4, 2.1, -1.4), 5.8, V(-0.2, 0.14, 1)), it('gallery', V(53.0, 2.5, 1.9), 3.0, V(0.5, 0.12, 1))] },
  ];
  const ray = new THREE.Raycaster(), P = V(0, 0, 0), look = V(0, 0, 0), dir = V(0, 0, 1), out = { stop: 0, near: 0, focus: 0, spots: [] }, fl = V(0, 0, 0), fd = V(0, 0, 1);
  let sm = null, foc = null, fk = 0, fw = 3, px = 0, py = 0, cur = 0;
  const redraw = () => { S.forEach((q) => q.draw()); near.draw(); book.draw(); };
  const pictures = loadPictures(redraw); document.fonts?.ready.then(redraw);
  return { ...st, list, out, redraw, pictures, focus(k) { foc = k; },
    update(t, dt, s) {
      const N = list.length, still = s.at != null, target = still ? s.at + 0.5 : clamp(s.progress, 0, 0.9999) * N;
      sm = sm == null || still ? target : damp(sm, target, Math.abs(target - sm) > 1.4 ? 5 : 8, dt);
      const i = Math.min(N - 1, Math.floor(sm)), f = sm - i, nw = s.aspect < 1.35; cur = i;
      // rest in the middle of a stop, travel around the borders between stops
      const half = 0.3, e0 = i > 0 ? clamp((f + half) / (2 * half)) : 1, e1 = i < N - 1 ? clamp((f - (1 - half)) / (2 * half)) : 0, go = f < 0.5 ? io(e0) : io(e1);
      const from = f < 0.5 ? list[Math.max(0, i - 1)] : list[i], to = f < 0.5 ? list[i] : list[Math.min(N - 1, i + 1)], mix = (k) => from[k] + (to[k] - from[k]) * go, trip = from === to ? 0 : 1 - Math.abs(go * 2 - 1);
      px = damp(px, s.pointer.x, 4, dt); py = damp(py, s.pointer.y, 4, dt);
      const drift = clamp((f - 0.5) * 2, -1, 1), a = (nw ? 0.12 : 0.1) * drift * (1 - trip) + px * 0.05 + (from === to ? 0 : (0.5 - Math.abs(go - 0.5)) * 0.42);
      look.set(nw ? mix('tx') : mix('x'), nw ? mix('ty') : mix('y'), 0); dir.set(Math.sin(a), mix('lift') - trip * 0.05 - py * 0.02, Math.cos(a));
      let w = (nw ? mix('tall') : mix('w')) * (1 - trip * 0.2), h = (nw ? 0.1 : mix('h')) * (1 - trip * 0.2); if (nw) { look.y -= w / s.aspect * 0.12; }
      const q = foc && list[i].items.find((z) => z.key === foc); fk = still ? (q ? 1 : 0) : damp(fk, q ? 1 : 0, 5, dt);
      if (q) { const k = still || fk < 0.02 ? 1 : 1 - Math.exp(-7 * dt); fl.lerp(q.at, k); fd.lerp(q.from, k); fw += (q.w - fw) * k; }
      if (fk > 0.002) { const e = io(fk), W2 = fw * (nw ? 1.15 : 1.75), H2 = fw * (nw ? 1.8 : 0.98); look.lerp(P.copy(fl).add(nw ? V(0, -fw * 0.5, 0) : V(fw * 0.36, 0, 0)), e); dir.lerp(P.copy(fd).normalize(), e); w += (W2 - w) * e; h += (H2 - h) * e; }
      frame(cam, s.aspect, look, dir, w, h);
      key.position.set(look.x - 7, 13, 10); key.target.position.set(look.x, 0, -1); key.target.updateMatrixWorld();
      mark.position.y = 5.5 + Math.sin(t * 1.7) * 0.12; mark.rotation.y = t * 0.8; pc.head.rotation.y = Math.sin(t * 0.45) * 0.35; pc.head.rotation.x = Math.sin(t * 0.33) * 0.06;
      bulbs.forEach((set, j) => set.forEach((im, k) => im.material.color.setHex(k === 1 ? 0xff7a3c : 0xfff2dc).multiplyScalar(0.72 + 0.5 * (0.5 + 0.5 * Math.sin(t * (1.1 + k * 0.37) + j * 1.7 + k * 2.1)))));
      if (flakes && !s.frozen) { const { P: p, D, pts } = flakes; for (let n = 0; n < D.length; n++) { let y = p[n * 3 + 1] - D[n][0] * dt; if (y < 0) y += 11; p[n * 3 + 1] = y; p[n * 3] += Math.sin(t * 0.8 + D[n][1]) * D[n][2] * dt; } pts.position.x = look.x; pts.geometry.attributes.position.needsUpdate = true; }
      cam.updateMatrixWorld(); out.stop = i; out.near = trip; out.focus = fk;
      out.spots = list[i].items.map((z) => { P.copy(z.at).project(cam); return { key: z.key, x: (P.x + 1) / 2, y: (1 - P.y) / 2, on: P.z < 1 && Math.abs(P.x) < 0.96 && Math.abs(P.y) < 0.93 }; });
    } };
}
