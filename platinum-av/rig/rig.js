/* Platinum Audio/Visual: the 3D stages.
   One WebGL context draws every stage; each [data-rig] frame holds a plain 2D canvas that takes a copy, so the
   page never holds more than one context. A stage draws only while it is on screen. The stills in the HTML stay
   underneath: with no WebGL, no script or reduced motion they are the picture. */
import * as THREE from './vendor/three.module.min.js';
import * as K from './models.js';
import { tour } from './venues.js';
import { builder, thumb } from './builder.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = t => 1 - Math.pow(1 - clamp(t), 3);
const io = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

let R = null, env = null;
function renderer() {
  if (R) return R;
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap;
  R.setPixelRatio(1); R.setClearColor(0, 0);
  R.debug.onShaderError = fail; R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
  // a photo studio to reflect: grey room, one long softbox overhead, two at the sides
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const add = (c, k, sx, sy, sz, x, y, z, side = THREE.FrontSide) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side }));
    m.scale.set(sx, sy, sz); m.position.set(x, y, z); s.add(m);
  };
  add(0xb2b4b8, 0.62, 20, 12, 20, 0, 4, 0, THREE.BackSide);
  add(0xffffff, 9, 7, 0.1, 2.6, 0, 8, 2);
  add(0xffffff, 5, 0.1, 5, 3.2, -8, 3.4, 2);
  add(0xffffff, 3.6, 0.1, 5, 2, 8, 3.4, 4);
  add(0x20262c, 0.5, 2.4, 6, 0.1, 3.4, 2, 9);
  add(0x20262c, 0.5, 2.4, 6, 0.1, -4.6, 2, 9);
  const pm = new THREE.PMREMGenerator(R);
  env = pm.fromScene(s, 0.025).texture; pm.dispose();
  return R;
}

function studio({ fov = 22, size = 3, ground = 0.2, light = [-2.4, 5.2, 3.4], map = 1024 } = {}) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.95;
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(...light); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 16 });
  key.shadow.mapSize.set(map, map); key.shadow.radius = 9; key.shadow.blurSamples = 18; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: ground, color: 0x1c1c20 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  return { scene, cam: new THREE.PerspectiveCamera(fov, 1, 0.1, 60), key, floor };
}
/* a soft contact shadow under a thing */
let blobTex = null;
function blob(parent, x, z, w, d, o = 0.42) {
  if (!blobTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), l = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    l.addColorStop(0, 'rgba(18,18,22,1)'); l.addColorStop(0.45, 'rgba(18,18,22,.5)'); l.addColorStop(1, 'rgba(18,18,22,0)');
    g.fillStyle = l; g.fillRect(0, 0, 128, 128); blobTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: o, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.002, z); parent.add(m); return m;
}
/* a camera that keeps a w x h window of the scene in view at any frame shape */
const frame = (cam, aspect, look, dir, w, h) => {
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), d = Math.max(h / 2 / t, w / 2 / (t * aspect));
  cam.aspect = aspect; cam.position.copy(look).addScaledVector(dir.clone().normalize(), d); cam.lookAt(look); cam.updateProjectionMatrix();
};

/* ================================================================ the stages */
const SCENES = {
  thumb: key => thumb({ studio, frame }, key),
  tour: () => tour({ studio, frame, damp, io, clamp }),
  builder: () => builder({ studio, frame, damp, io, out, clamp }),

  /* one piece of equipment, for its card */
  card(only) {
    const st = studio({ size: 2.2, ground: 0.18, fov: 24, map: 512 }), { scene, cam } = st;
    const W = new THREE.Color(), items = {};
    const item = (key, build, view, live) => { if (key !== only) return; const g = new THREE.Group(); scene.add(g); const o = build(g); items[key] = { g, o, view, live, k: 0 }; };
    item('dj', g => {
      const c = K.roadCase(1.24, 0.72, 0.66), d = K.djDeck(); d.g.position.y = c.top; c.g.add(d.g); g.add(c.g); blob(g, 0, 0, 1.9, 1.3);
      const a = K.speaker({ stand: 1.0 }), b = K.speaker({ stand: 1.0 });
      a.g.position.set(-0.98, 0, -0.42); a.g.rotation.y = 0.28; b.g.position.set(0.98, 0, -0.42); b.g.rotation.y = -0.28; g.add(a.g, b.g); blob(g, -0.98, -0.42, 0.8, 0.7); blob(g, 0.98, -0.42, 0.8, 0.7);
      return { d, a, b };
    }, { look: V(0, 0.84, 0), dir: V(0.24, 0.42, 1), w: 2.86, h: 2.1 }, (o, t) => {
      o.d.plates[0].rotation.y = -t * 2.1; o.d.plates[1].rotation.y = -t * 2.1 - 1;
      o.d.faders.forEach((f, i) => { f.position.z = 0.11 + Math.sin(t * 0.9 + i * 2.1) * 0.045; });
      const b = Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.9)), 6) * 0.012; o.a.cone.position.z = o.b.cone.position.z = b;
    });
    item('booth', g => { const b = K.photoBooth(); g.add(b.g); blob(g, 0, 0, 1, 0.9); return b; },
      { look: V(0, 0.86, 0), dir: V(-0.42, 0.1, 1), w: 1.5, h: 1.92 }, (o, t) => o.pic.paint(t));
    item('uplight', g => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.86), new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.95, envMapIntensity: 0.5 })); wall.position.set(0, 0.93, -0.5); wall.receiveShadow = true; g.add(wall);
      const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
      const im = x.createImageData(256, 512);
      for (let j = 0; j < 512; j++) for (let i = 0; i < 256; i++) { const h = 1 - j / 511, u = (i / 255 - 0.5) * 2, w = 0.3 + h * 0.75, e = Math.exp(-Math.pow(Math.abs(u) / w, 2.4) * 1.7), v = e * Math.pow(1 - h, 0.72) * (0.25 + 0.75 * Math.min(1, h * 9)); im.data.set([255, 255, 255, 255 * clamp(v * 1.05) * clamp((1 - Math.abs(u)) * 5)], (j * 256 + i) * 4); }
      x.putImageData(im, 0, 0); const tex = new THREE.CanvasTexture(c);
      const set = [-0.76, 0, 0.76].map((X, i) => { const u = K.uplight(); u.g.position.set(X, 0, -0.16); u.g.scale.setScalar(1.12); g.add(u.g); blob(g, X, -0.14, 0.55, 0.5);
        const wash = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.84), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); wash.position.set(X, 0.92, -0.494 + i * 0.002); g.add(wash); return { u, wash }; });
      return { set };
    }, { look: V(0, 0.9, -0.3), dir: V(0.16, 0.14, 1), w: 2.78, h: 2.05 }, (o, t) => {
      const C = [0xe3221f, 0xff7a0f, 0xf2281f, 0xffa62b], n = C.length;   // neighbours that fade cleanly
      o.set.forEach((s, i) => { const p = t * 0.22 + i, a = Math.floor(p) % n, f = io((p % 1 - 0.55) / 0.45); W.set(C[a]).lerp(new THREE.Color(C[(a + 1) % n]), f); s.wash.material.color.copy(W); s.u.led.color.copy(W).lerp(new THREE.Color(0xffffff), 0.35); });
    });
    item('sound', g => { const c = K.roadCase(1.3, 0.56, 0.78), d = K.board(); d.g.scale.setScalar(1.12); d.g.position.y = c.top; c.g.add(d.g); g.add(c.g); blob(g, 0, 0, 2, 1.4); return d; },
      { look: V(0, 0.55, 0.02), dir: V(-0.42, 0.68, 1), w: 1.72, h: 1.32 }, (o, t) => o.move(t));
    item('stream', g => { const c = K.camera({ stand: 1.0, scale: 2.6 }); g.add(c.g); blob(g, 0, 0, 0.9, 0.8); return c; },
      { look: V(0, 1.14, 0), dir: V(0.4, 0.16, 1), w: 1.1, h: 1.14 }, (o, t, s) => { o.pan.rotation.y = 0.3 + Math.sin(t * 0.5) * 0.6; o.tilt.rotation.x = Math.sin(t * 0.37 + 1) * 0.18 - 0.06; o.tally.visible = t % 1.4 < 1; });
    item('theater', g => { const w = K.videoWall(); g.add(w.g); blob(g, 0, 0, 2.2, 0.9); return w; },
      { look: V(0, 0.88, 0), dir: V(-0.36, 0.12, 1), w: 2.3, h: 1.78 }, (o, t) => o.pic.paint(t));
    const it = items[only], v = it.view; let px = 0, turn = 0;
    return { ...st, update(t, dt, s) {
      px = damp(px, s.hover ? s.local : 0, 5, dt); turn = damp(turn, s.hover ? 1 : 0, 4, dt);
      const e = out(s.age / 0.9); it.g.position.y = (1 - e) * 0.16; it.g.rotation.y = (1 - e) * -0.8;
      it.live(it.o, t, s);
      frame(cam, s.aspect, v.look, v.dir.clone().applyAxisAngle(V(0, 1, 0), Math.sin(t * 0.5 + v.w * 9) * 0.2 * (1 - turn) - px * 0.75), v.w * 1.05, v.h * 1.05);
    } };
  },

  /* beside the form: the plug finds its socket and the light comes on */
  plug() {
    const st = studio({ size: 1.6, ground: 0.2, fov: 22, light: [-1.4, 4.4, 3] }), { scene, cam } = st;
    const so = K.socket(); so.g.position.set(-0.86, 0.34, 0); scene.add(so.g); blob(scene, -0.86, 0, 0.5, 1);
    const pl = K.plug(), run = new THREE.Group(); run.add(pl.g); scene.add(run);
    const wire = K.cable([V(0.4, 0, 0), V(0.66, 0, 0), V(0.98, -0.06, 0.06), V(1.3, -0.22, 0.2), V(1.72, -0.31, 0.12), V(2.3, -0.31, -0.12), V(3.4, -0.31, -0.1)], { r: 0.036, seg: 200, repeat: 2 });
    run.add(wire.g); run.position.y = 0.34;
    const off = new THREE.Color(0x55565b), on = new THREE.Color(0xff3a34);
    return { ...st, intro: 2, update(t, dt, s) {
      const k = io((s.age - 0.5) / 1.1); run.position.x = 0.36 - k * 0.915; run.rotation.x = (1 - k) * 0.5;
      so.on.color.copy(off).lerp(on, io((s.age - 1.55) / 0.25)); wire.flow(t); wire.g.material.emissiveIntensity = 1.3 * io((s.age - 1.55) / 0.3);
      frame(cam, s.aspect, V(0.1, 0.2, 0), V(0.34 + s.pointer.x * 0.05, 0.42, 1), 2.3, 0.9);
    } };
  },
};

/* ================================================================ running them */
const live = new Set(), all = [];
let frameNo = 0, raf = 0, last = 0, quality = 1, slow = 0, gap = 0, dead = false;
const pointer = { x: 0, y: 0 }; let onfail = null;
/* a graphics card that refuses a shader or drops the context: every stage goes back to its still */
function fail() {
  dead = true; onfail?.();
  for (const s of all) { s.host.classList.remove('is-live', 'has-rig'); s.canvas.remove(); }
}

function draw(s, dt, real = dt) {
  const r = renderer(), dpr = Math.min(devicePixelRatio || 1, s.name === 'card' ? 1.75 : 2) * quality;
  const w = Math.max(2, Math.round(s.cw * dpr)), h = Math.max(2, Math.round(s.ch * dpr));
  if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
  s.aspect = w / h; s.t += dt; s.age += real;
  if (s.track) { const b = s.track.getBoundingClientRect(); s.progress = clamp(-b.top / Math.max(1, b.height - innerHeight)); }
  s.stage.update(s.t, dt, s);
  if (gap && s.age > 3) s.stage.key.shadow.autoUpdate = false;   // a weak machine keeps the shadow it has
  const el = r.domElement;
  if (el.width < w || el.height < h) r.setSize(Math.max(el.width, w), Math.max(el.height, h), false);
  r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true);
  r.clear(); r.render(s.stage.scene, s.stage.cam);
  s.ctx.clearRect(0, 0, w, h); s.ctx.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h);
  if (!s.shown && !dead) { s.shown = true; if (paused) s.paused = true; s.host.classList.add('is-live', 'has-rig'); }
  s.host.onframe?.(s.stage);
}
function tick(now) {
  raf = 0;
  if (dead || document.hidden) return;
  if (gap && last && now - last < gap) { raf = requestAnimationFrame(tick); return; }
  const real = last ? Math.min(0.25, (now - last) / 1000) : 0.016, dt = Math.min(0.05, real);
  // a weak machine: a smaller picture first, then fewer frames, so the page itself stays quick
  if (!gap) { const ms = last ? now - last : 0; if (ms > 40) { slow += ms > 120 ? 5 : 1; if (slow > 16) { if (quality > 0.5) quality -= 0.25; else { gap = 110; quality = 0.4; } slow = 0; } } else slow = Math.max(0, slow - 1); }
  last = now;
  // several cards at once take turns, two or three a frame: they move slowly, so only the page's own smoothness shows
  frameNo++; const cards = [...live].filter(s => s.name === 'card'), share = cards.length > 4 ? 3 : cards.length > 2 ? 2 : 1;
  for (const s of live) {
    if (s.paused || !s.ready) continue;
    s.wait = (s.wait || 0) + dt; s.waitReal = (s.waitReal || 0) + real;
    if (s.name === 'card' && !s.hover && s.shown && (cards.indexOf(s) + frameNo) % share) continue;
    draw(s, s.wait, s.waitReal); s.wait = s.waitReal = 0;
  }
  if ([...live].some(s => !s.paused)) raf = requestAnimationFrame(tick); else last = 0;
}
const wake = () => { if (!raf && !dead && !document.hidden && live.size) { last = 0; raf = requestAnimationFrame(tick); } };

/* the canvas stands in the frame from the start; the scene itself is built when it comes near */
let paused = false;
function prepare(host) {
  if (dead || host.rig || !SCENES[host.dataset.rig]) return;
  const canvas = document.createElement('canvas'); canvas.className = 'rig__canvas'; canvas.setAttribute('aria-hidden', 'true');
  const s = { host, name: host.dataset.rig, key: host.dataset.item, ready: false, track: host.closest('[data-track]'), canvas, ctx: canvas.getContext('2d'), stage: null, t: 0, age: 0, pointer, hover: false, local: 0, progress: 0, paused, shown: false, cw: host.clientWidth, ch: host.clientHeight };
  const over = host.closest('a') || host;
  over.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = over.getBoundingClientRect(); s.hover = true; s.local = (e.clientX - b.left) / b.width * 2 - 1; });
  over.addEventListener('pointerleave', () => { s.hover = false; });
  host.append(canvas); host.rig = s; all.push(s);
}
/* one switch stops and starts every scene */
export function pause(v) { paused = v; for (const s of all) s.paused = v && s.shown; wake(); }
function mount(s) {
  if (dead || s.stage) return;
  renderer(); s.stage = SCENES[s.name](s.key);
  // shaders first, off the main thread where the browser can: the entrance then starts on a warm engine
  s.stage.all?.(); R.compileAsync(s.stage.scene, s.stage.cam).catch(() => {}).then(() => { s.ready = true; wake(); });
  new ResizeObserver(([e]) => { s.cw = e.contentRect.width; s.ch = e.contentRect.height; if (s.paused && s.ready && s.cw) draw(s, 0); }).observe(s.host);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && e.boundingClientRect.width) { live.add(s); wake(); } else live.delete(s); }, { rootMargin: '60px' }).observe(s.host);
}
/* draw a paused stage once more, after the page changed something in it */
export function poke(host) { const s = host.rig; if (s?.paused && s.ready && !dead) requestAnimationFrame(() => draw(s, 0.8)); }
export function start(hosts, fallen) {
  onfail = fallen;
  if (!window.WebGL2RenderingContext) return false;
  try { renderer(); } catch { return false; }   // no 3D on this machine: the stills are the pictures
  hosts.forEach(prepare);
  const go = h => { if (!h.rig) return; try { mount(h.rig); } catch (e) { console.warn('rig: the still stays', h.dataset.rig, e); } };
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); go(e.target); } }), { rootMargin: '90% 0px' });
  go(hosts[0]); hosts.slice(1).forEach(h => near.observe(h));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  return true;
}

/* the stills in rig/stills: the same scenes, finished, as transparent pictures (tools/stills.mjs) */
export function still(name, key, w, h, t = key === 'booth' ? 8.7 : 7.45) {
  const r = renderer(), stage = SCENES[name](key);
  const s = { aspect: w / h, age: 9, at: typeof key === 'number' ? key : null, pointer: { x: 0, y: 0 }, hover: false, local: 0, progress: 0 };
  stage.update(t, 0.6, s); stage.update(t, 0.0001, s);
  r.setSize(w, h, false); r.setViewport(0, 0, w, h); r.setScissorTest(false); r.clear(); r.render(stage.scene, stage.cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(r.domElement, 0, 0);
  return c.toDataURL('image/webp', 0.88);
}
