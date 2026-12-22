/* HQ Agency: runs the 3D stages. One WebGL context draws them all; every [data-scene] frame holds a plain 2D
   canvas that takes a copy. A stage draws only while it is on screen and gets lighter by itself on slow machines.
   The still pictures in the HTML stay underneath and are what shows with no WebGL or reduced motion. */
import { THREE, clamp } from './kit.js';
import { street } from './street.js';
import { studioScene, object } from './studio.js';

let R = null, env = null;
function renderer() {
  if (R) return R;
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.04;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setPixelRatio(1); R.setClearColor(0, 0);
  R.debug.onShaderError = fail; R.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });
  // what the metal and glass reflect: a pale room with one long light overhead and two at the sides
  const s = new THREE.Scene(), b = new THREE.BoxGeometry(1, 1, 1), add = (c, k, sx, sy, sz, x, y, z, side = THREE.FrontSide) => { const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); s.add(m); };
  add(0xc2c3c4, 0.66, 20, 12, 20, 0, 4, 0, THREE.BackSide); add(0x9b9a97, 0.5, 20, 0.1, 20, 0, -1.9, 0); add(0xffffff, 8, 8, 0.1, 2.8, 0, 8.6, 1.5); add(0xffffff, 4.4, 0.1, 5, 3.4, -8, 3.6, 2); add(0xffffff, 3.2, 0.1, 5, 2, 8, 3.6, 4); add(0x24282d, 0.5, 2.2, 6, 0.1, 3.6, 2, 9); add(0x24282d, 0.5, 2.2, 6, 0.1, -4.6, 2, 9);
  const pm = new THREE.PMREMGenerator(R); env = pm.fromScene(s, 0.02).texture; pm.dispose(); return R;
}
function studio({ fov = 24, size = 4, ground = 0.2, light = [-3, 6, 4], map = 1024, far = 20 } = {}) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.92;
  const key = new THREE.DirectionalLight(0xfffaf2, 2.0); key.position.set(...light); key.castShadow = true; Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far }); key.shadow.mapSize.set(map, map); key.shadow.radius = 5; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; scene.add(key, key.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 60), new THREE.ShadowMaterial({ opacity: ground, color: 0x1c1b1e })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  return { scene, cam: new THREE.PerspectiveCamera(fov, 1, 0.1, 160), key, floor };
}
/* a camera that keeps a w x h window of the scene in view in any frame shape */
const frame = (cam, aspect, look, dir, w, h) => { const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), d = Math.max(h / 2 / t, w / 2 / (t * aspect)); cam.aspect = aspect; cam.position.copy(look).addScaledVector(dir.clone().normalize(), d); cam.lookAt(look); cam.updateProjectionMatrix(); };
const kit = { studio, frame };
const SCENES = { street: (o) => street(kit, o), builder: () => studioScene(kit), object: (o) => object(kit, o) };

const live = new Set(), all = [], pointer = { x: 0, y: 0 };
let raf = 0, last = 0, quality = 1, slow = 0, gap = 0, dead = false, paused = false, onfail = null;
function fail() { dead = true; for (const s of all) { s.host.classList.remove('is-live'); s.canvas.remove(); } onfail?.(); }

function draw(s, dt) {
  const r = renderer(), dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.75 : 2) * quality, w = Math.max(2, Math.round(s.cw * dpr)), h = Math.max(2, Math.round(s.ch * dpr));
  if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
  s.aspect = w / h; s.frozen = paused; if (!paused) s.t += dt; if (s.track) { const b = s.track.getBoundingClientRect(); s.progress = clamp(-(b.top - (s.top || 0)) / Math.max(1, b.height - (s.pin ? s.pin.offsetHeight : s.ch))); }
  s.stage.update(s.t, dt, s); const el = r.domElement; if (el.width < w || el.height < h) r.setSize(Math.max(el.width, w), Math.max(el.height, h), false);
  r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.clear(); r.render(s.stage.scene, s.stage.cam);
  s.ctx.clearRect(0, 0, w, h); s.ctx.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h); if (!s.shown && !dead) { s.shown = true; s.host.classList.add('is-live'); } s.onframe?.(s.stage);
}
function tick(now) {
  raf = 0; if (dead || document.hidden) return; if (gap && last && now - last < gap) { raf = requestAnimationFrame(tick); return; }
  const ms = last ? now - last : 16, dt = Math.min(0.05, ms / 1000);
  if (!gap && last) { if (ms > 40) { slow += ms > 120 ? 5 : 1; if (slow > 16) { if (quality > 0.5) quality -= 0.25; else { gap = 90; quality = 0.45; } slow = 0; } } else slow = Math.max(0, slow - 1); }
  last = now; let busy = false;
  for (const s of live) if (s.ready && (!paused || s.track || !s.shown || s.want > 0)) { draw(s, dt); s.want = Math.max(0, (s.want || 0) - dt); if (!paused || s.track || s.want > 0) busy = true; } // paused: the street still follows the scroll
  if (busy) raf = requestAnimationFrame(tick); else last = 0;
}
const wake = () => { if (!raf && !dead && !document.hidden && live.size) { last = 0; raf = requestAnimationFrame(tick); } };
export function pause(v) { paused = v; wake(); }
/* let a paused stage run for a moment, after the page changed something in it */
export function nudge(s, sec = 1.6) { s.want = sec; wake(); }
function mount(s, opts) {
  if (dead || s.stage) return; renderer(); s.stage = SCENES[s.name](opts); s.onmount?.(s.stage);
  R.compileAsync(s.stage.scene, s.stage.cam).catch(() => {}).then(() => { s.ready = true; wake(); });
  new ResizeObserver(([e]) => { s.cw = e.contentRect.width; s.ch = e.contentRect.height; nudge(s, 0.1); }).observe(s.host);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && e.boundingClientRect.width) { live.add(s); wake(); } else live.delete(s); }, { rootMargin: '80px' }).observe(s.host);
}
/* add a stage to a frame on the page. The scene is built when the frame comes near. Returns a handle, or null with no 3D here. */
export function add(host, { name = host.dataset.scene, opts, track = null, onframe, onmount, now = false, failed } = {}) {
  if (failed) { const p = onfail; onfail = () => { p?.(); failed(); }; } if (dead || !window.WebGL2RenderingContext) return null; try { renderer(); } catch { return null; }
  const canvas = document.createElement('canvas'); canvas.className = 'scene__canvas'; canvas.setAttribute('aria-hidden', 'true');
  const s = { host, name, canvas, ctx: canvas.getContext('2d'), track, onframe, onmount, pointer, t: 0, progress: 0, cw: host.clientWidth, ch: host.clientHeight, stage: null }; host.append(canvas); all.push(s);
  const go = () => { try { mount(s, opts); } catch (e) { console.warn('3D: the picture stays', name, e); canvas.remove(); failed?.(); } };
  if (now) go(); else { const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); go(); } }, { rootMargin: '70% 0px' }); near.observe(host); }
  return s;
}
if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
document.addEventListener('visibilitychange', wake);

/* the still pictures: the same scenes drawn once (../scene-tools/stills.mjs, outside the published site) */
export async function still(name, opts, w, h, at, setup) {
  const r = renderer(), stage = SCENES[name](opts), s = { aspect: w / h, at, pointer: { x: 0, y: 0 }, progress: 0, cw: w, ch: h }; setup?.(stage);
  await stage.pictures; await new Promise((q) => setTimeout(q, 500)); stage.redraw?.(); for (let i = 0; i < 3; i++) stage.update(7.4, 0.02, s);
  r.setSize(w, h, false); r.setViewport(0, 0, w, h); r.setScissorTest(false); r.clear(); r.render(stage.scene, stage.cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(r.domElement, 0, 0); return c.toDataURL('image/webp', 0.9);
}
