/* The builder's studio: a laptop and a phone whose pages change with every choice, plus one object per extra.
   set(state) takes { biz, pages, gallery, booking, bot, seo, brand, interactive, stats } and a section to show. */
import * as K from './kit.js';
import { desktop, phonePage, phoneBooking, phoneChat, props, loadPictures } from './screens.js';
const { THREE, V, group, mesh, rbox, mats, clamp, io, damp } = K;
const DW = 1296, DH = 810, DT = 3300, PW = 585, PV = 1218, PT = 2760;

export function studioScene({ studio, frame }) {
  const st = studio({ size: 4.6, ground: 0.22, fov: 24, light: [-3.4, 7, 5.4], map: 1024, far: 22 }), { scene, cam } = st, m = mats(), g = group(scene);
  const dt = K.canvasTex(DW, DT, () => {}), pt = K.canvasTex(PW, PT, () => {}); dt.generateMipmaps = pt.generateMipmaps = false; dt.minFilter = pt.minFilter = THREE.LinearFilter; dt.repeat.set(1, DH / DT); pt.repeat.set(1, PV / PT);
  const lap = K.laptop(dt, 3.5, 0.2), ph = K.phone(pt, 1.72); lap.g.position.set(-0.42, 0, 0); g.add(lap.g); ph.g.position.set(1.86, 0.012, 0.95); ph.g.rotation.y = -0.22; ph.body.rotation.x = -0.05; g.add(ph.g);
  /* the extras */
  const tx = (k, w, h) => { const t = K.canvasTex(w, h, props[k]); document.fonts?.ready.then(() => { props[k](t.ctx, w, h); t.needsUpdate = true; }); return t; }, ex = {}, put = (k, o, x, y, z, ry = 0) => { const q = group(g, x, y, z, ry); q.add(o); q.scale.setScalar(0.0001); q.visible = false; ex[k] = { q, on: 0, v: 0, s: 0, y }; };
  put('seo', K.pin(0.92), -2.66, 0.02, -0.7); put('stats', K.bars(0.78), -2.92, 0, 0.72, 0.3); put('brand', K.cards(tx('cardFront', 512, 294), tx('cardBack', 512, 294), 0.72), -0.62, 0, 1.86, -0.04);
  put('booking', K.calendar(tx('month', 512, 522), 0.95), 3.02, 0, -0.35, -0.34); put('bot', K.bubble(tx('chat', 512, 297), 0.7), 2.5, 1.86, 0.1, -0.22);
  let S = { biz: 'detail', pages: 6 }, at = {}, pat = {}, H = DH, PH = PV, mode = 'page', want = 0, y = 0, pw = 0, py = 0, dirty = true, flash = 0, px = 0, pyy = 0;
  const paint = () => {
    const d = desktop(dt.ctx, DW, S.biz, S); at = d.at; H = Math.min(DT, d.height * DW / 1440); dt.needsUpdate = true;
    const o = mode === 'chat' ? phoneChat(pt.ctx, PW, S.biz) : mode === 'booking' ? phoneBooking(pt.ctx, PW, S.biz, S) : phonePage(pt.ctx, PW, S.biz, S); pat = o.at; PH = mode === 'page' ? Math.min(PT, o.height * PW / 390) : PV; pt.needsUpdate = true;
  };
  const pictures = loadPictures(() => { dirty = true; }); document.fonts?.ready.then(() => { dirty = true; });
  return { ...st, pictures,
    set(next, show) {
      S = { ...S, ...next }; for (const k of Object.keys(ex)) ex[k].on = S[k] ? 1 : 0;
      if (show) { mode = show === 'bot' ? 'chat' : show === 'booking' ? 'booking' : 'page'; S.show = show; } if ((mode === 'chat' && !S.bot) || (mode === 'booking' && !S.booking)) mode = 'page';
      dirty = true; flash = 1; },
    update(t, dt2, s) {
      if (dirty) { paint(); dirty = false; const k = S.show; want = k && at[k] != null ? clamp(at[k] * DW / 1440 - DH * 0.1, 0, H - DH) : 0; pw = mode === 'page' && k && pat[k] != null ? clamp(pat[k] * PW / 390 - PV * 0.08, 0, PH - PV) : 0; if (s.at != null) { y = want; py = pw; } }
      y = damp(y, want, 4.2, dt2); py = damp(py, pw, 4.2, dt2); dt.offset.y = 1 - (y + DH) / DT; pt.offset.y = 1 - (py + PV) / PT;
      flash = damp(flash, 0, 5, dt2); lap.g.position.y = flash * 0.03;
      for (const [k, e] of Object.entries(ex)) { // a small spring: things land, they do not fade
        if (s.at != null) e.v = e.on; else { e.s += ((e.on - e.v) * 150 - e.s * 15) * Math.min(dt2, 0.033); e.v += e.s * Math.min(dt2, 0.033); }
        const v = Math.max(0.0001, e.v); e.q.visible = v > 0.01; e.q.scale.setScalar(v); e.q.position.y = e.y + (k === 'bot' ? Math.sin(t * 1.3) * 0.035 : 0); }
      ex.seo.q.rotation.y = t * 0.7;
      px = damp(px, s.pointer.x, 4, dt2); pyy = damp(pyy, s.pointer.y, 4, dt2); const nw = s.aspect < 1.1, a = -0.03 + px * 0.13 + Math.sin(t * 0.24) * 0.03;
      frame(cam, s.aspect, V(nw ? 0.2 : 0.06, nw ? 1.05 : 0.86, 0.1), V(Math.sin(a), 0.25 - pyy * 0.05, Math.cos(a)), nw ? 6.0 : 7.5, nw ? 3.3 : 3.45);
    } };
}

/* one object alone: pictures for the example sites and the service list (drawn once by tools, not on the page) */
export function object({ studio, frame }, k) {
  const st = studio({ size: 5, ground: 0.24, fov: 22, light: [-3.4, 7, 5], map: 2048, far: 24 }), { scene, cam } = st, g = group(scene); let v;
  const tx = (n, w, h) => K.canvasTex(w, h, props[n]);
  const dk = (biz, o = {}) => { const t = K.canvasTex(1296, 810, () => {}); desktop(t.ctx, 1296, biz, { pages: 6, brand: true, booking: true, ...o }); st.paint = () => { desktop(t.ctx, 1296, biz, { pages: 6, brand: true, booking: true, ...o }); t.needsUpdate = true; }; return t; };
  const fn = (f, biz) => { const t = K.canvasTex(585, 1218, () => {}); st.paint = () => { f(t.ctx, 585, biz, { brand: true, booking: true }); t.needsUpdate = true; }; st.paint(); return t; };
  if (k === 'car') { const o = K.car({ paint: 0xc3c8ce }); g.add(o.g); o.g.rotation.y = -0.34; v = [V(0.03, 0.7, 0), V(0, 0.15, 1), 5.1, 1.9]; }
  if (k === 'chair') { const o = K.barberChair(); g.add(o.g); o.g.rotation.y = -0.5; v = [V(0, 0.9, 0.05), V(0, 0.14, 1), 1.5, 1.95]; }
  if (k === 'cake') { const o = K.cake(); g.add(o.g); v = [V(0, 0.66, 0), V(0, 0.34, 1), 1.75, 1.5]; }
  if (k === 'house') { K.house(g, { x: 0, z: 1.8 }); g.rotation.y = -0.36; v = [V(0.1, 2.3, 0), V(0, 0.14, 1), 10.4, 6.6]; }
  if (k === 'web') { const o = K.laptop(dk('bakery'), 2.9, 0.2); g.add(o.g); g.rotation.y = 0.32; v = [V(0, 0.98, -0.1), V(0, 0.3, 1), 3.9, 2.7]; }
  if (k === 'refresh') { const o = K.crt(tx('old', 640, 480)); g.add(o); o.position.set(-0.95, 0, -0.35); o.rotation.y = 0.34; const p = K.laptop(dk('build'), 1.9, 0.2); p.g.position.set(0.85, 0, 0.45); p.g.rotation.y = -0.22; g.add(p.g); v = [V(-0.02, 0.76, 0), V(0, 0.24, 1), 3.9, 2.4]; }
  if (k === 'seo') { const o = K.pin(1.25); const map = K.canvasTex(1024, 700, (x, w, h) => { x.fillStyle = '#e9ebe6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 16; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 130 - 40, 0); x.lineTo(i * 130 + 60, h); x.stroke(); } for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, i * 130 + 40); x.lineTo(w, i * 130 - 20); x.stroke(); } x.strokeStyle = '#a9c8de'; x.lineWidth = 70; x.beginPath(); x.moveTo(250, -40); x.bezierCurveTo(420, 260, 640, 170, 1090, 330); x.stroke(); }); mesh(g, rbox(3.2, 0.09, 2.2, 0.03), mats().white, 0, 0.045, 0); const f = mesh(g, new THREE.PlaneGeometry(3.12, 2.13), new THREE.MeshStandardMaterial({ map, roughness: 0.8 }), 0, 0.092, 0, -Math.PI / 2); f.castShadow = false; o.position.set(0.25, 0.1, 0.1); g.add(o); const o2 = K.pin(0.6, mats().dark); o2.position.set(-0.95, 0.1, -0.35); g.add(o2); const o3 = K.pin(0.6, mats().dark); o3.position.set(1.1, 0.1, 0.62); g.add(o3); g.rotation.y = -0.22; v = [V(0, 0.62, 0), V(0, 0.5, 1), 3.9, 2.4]; }
  if (k === 'booking') { const c = K.calendar(tx('month', 512, 522), 1.35); c.position.set(-0.62, 0, -0.2); c.rotation.y = 0.24; g.add(c); const p = K.phone(fn(phoneBooking, 'barber'), 1.75); p.g.position.set(0.98, 0.01, 0.4); p.g.rotation.y = -0.2; g.add(p.g); v = [V(0.05, 0.86, 0), V(0, 0.22, 1), 3.6, 2.35]; }
  if (k === 'brand') { const c = K.cards(tx('cardFront', 1024, 588), tx('cardBack', 1024, 588), 1.7); g.add(c); c.position.set(-0.1, 0, 0); v = [V(0.05, 0.42, 0.2), V(0.12, 0.42, 1), 3.0, 1.7]; }
  if (k === 'bot') { const b = K.bubble(tx('chat', 1024, 594), 1.05); b.position.set(-0.72, 0.62, -0.1); b.rotation.y = 0.2; g.add(b); const p = K.phone(fn(phoneChat, 'detail'), 1.95); p.g.position.set(0.92, 0.01, 0.2); p.g.rotation.y = -0.22; g.add(p.g); v = [V(0.02, 0.98, 0), V(0, 0.16, 1), 3.5, 2.45]; }
  return { ...st, pictures: loadPictures(), update(t, dt, s) { st.paint?.(); frame(cam, s.aspect, v[0], v[1], v[2], v[3]); } };
}
