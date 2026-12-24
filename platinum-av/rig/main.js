/* The page's own script: header, the venue tour, pause switch and the quote form. The builder is in setup.js. */
import { ITEMS, PRESETS } from './catalog.js';
import * as setup from './setup.js';
const root = document.documentElement, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];

/* ---- header ---- */
const head = $('#head'), menu = $('.head__menu');
const open = v => { head.classList.toggle('is-open', v); menu.setAttribute('aria-expanded', String(v)); };
menu.addEventListener('click', () => open(menu.getAttribute('aria-expanded') !== 'true'));
$$('.head a').forEach(a => a.addEventListener('click', () => open(false)));
document.addEventListener('pointerdown', e => { if (!head.contains(e.target)) open(false); });
const links = new Map($$('.head__links a').map(a => [$(a.hash), a]));
const spy = new IntersectionObserver(es => es.forEach(e => { const a = links.get(e.target); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -55% 0px' });
links.forEach((a, s) => s && spy.observe(s));

/* ---- the tour ---- */
const tour = $('.tour'), stage = $('.tour__stage'), spots = $('.spots'), info = $('.info'), tabs = $$('.tabs [data-go]'), venues = $$('.venue');
const keys = venues.map(v => v.dataset.venue); let where = -1, chosen = null, scene = null, back = null;
const show = key => {
  if (!scene) return; chosen = key; scene.focus(key); info.hidden = !key; stage.classList.toggle('has-info', !!key);
  if (key) { $('#info-h').textContent = ITEMS[key].name; $('.info__line').textContent = ITEMS[key].line; const b = $('[data-info-add]'); b.textContent = 'Add to my setup'; b.disabled = false; $('.info__x').focus({ preventScroll: true }); }
  else if (back?.isConnected) { back.hidden = false; back.focus({ preventScroll: true }); back = null; }
};
function enter(i) {
  where = i; if (chosen) { back = null; show(null); }
  venues.forEach((v, j) => { v.classList.toggle('is-on', j === i); $$('a', v).forEach(a => { a.tabIndex = j === i ? 0 : -1; }); v.setAttribute('aria-hidden', String(j !== i)); });
  tabs.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  spots.replaceChildren(...scene.list[i].items.map(q => { const b = document.createElement('button'); b.type = 'button'; b.className = 'spot'; b.dataset.key = q.key; b.innerHTML = `<i></i><span>${ITEMS[q.key].name}</span>`; b.addEventListener('click', () => { back = b; show(q.key); }); return b; }));
}
stage.onframe = st => {
  scene = st; const o = st.out; if (o.venue !== where) enter(o.venue);
  if (chosen && o.near > 0.45) { back = null; show(null); }
  stage.classList.toggle('is-moving', o.near > 0.5); const w = stage.clientWidth, h = stage.clientHeight, bs = spots.children;
  o.spots.forEach((p, i) => { const b = bs[i]; if (!b) return; const on = p.on && o.near < 0.4 && !chosen && p.y > 0.09; b.style.transform = `translate(${(p.x * w).toFixed(1)}px, ${(p.y * h).toFixed(1)}px)`; if (on !== !b.hidden) b.hidden = !on; b.classList.toggle('flip', p.x > 0.8); });
};
const spot = e => { const b = stage.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
let down = null;
stage.addEventListener('pointerdown', e => { down = e.target.closest('a, button, .info, .venue__card') ? null : [e.clientX, e.clientY]; });
stage.addEventListener('click', e => { if (!scene || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return; const k = scene.pick(...spot(e)); if (k) { back = null; show(k); } else if (chosen) show(null); });
let hoverAt = 0; stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !scene || e.timeStamp - hoverAt < 70) return; hoverAt = e.timeStamp; const k = e.target.closest('a, button, .info, .venue__card') || chosen ? null : scene.pick(...spot(e)); stage.style.cursor = k ? 'pointer' : ''; $$('.spot', spots).forEach(b => b.classList.toggle('is-near', b.dataset.key === k)); });
$('.info__x').addEventListener('click', () => show(null));
$('[data-info-add]').addEventListener('click', e => { const ok = setup.add(chosen); e.target.textContent = ok ? 'Added' : 'That is the most we can fit'; e.target.disabled = true; });
tabs.forEach((b, i) => b.addEventListener('click', () => { const top = tour.getBoundingClientRect().top + scrollY, len = tour.offsetHeight - innerHeight; scrollTo({ top: top + len * ((i + (i ? 0.5 : 0)) / keys.length), behavior: 'smooth' }); }));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (chosen) show(null); else if (head.classList.contains('is-open')) { open(false); menu.focus(); } });
$$('[data-preset]').forEach(a => a.addEventListener('click', () => setup.preset(a.dataset.preset)));
$$('[data-add]').forEach(a => a.addEventListener('click', () => a.dataset.add.split(',').forEach(k => setup.add(k))));

/* ---- 3D ---- */
const hosts = $$('[data-rig]'), sw = $('[data-motion-switch]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let engine = null, still = false;
const face = () => { sw.innerHTML = still ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l9 6-9 6z"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>'; sw.setAttribute('aria-label', still ? 'Play animations' : 'Pause animations'); };
sw.addEventListener('click', () => { still = !still; root.classList.toggle('is-still', still); engine?.pause(still); setup.pause(still); face(); });
async function rig() {
  const on = root.classList.contains('tour-on');
  try { engine = await import('./rig.js'); if (!engine.start(on ? hosts : hosts.filter(h => h.dataset.rig === 'builder'), () => { root.classList.remove('tour-on'); setup.flat(); })) engine = null; } catch (e) { console.warn('rig: the stills stay', e); }
  if (!engine) { setup.flat(); return root.classList.remove('tour-on'); }
  setup.engine(engine, calm.matches); if (calm.matches) engine.pause(true); if (on) { face(); sw.hidden = false; }
}
setup.init(); rig();
calm.addEventListener('change', () => location.reload());

/* ---- the quote form ---- */
const form = $('.form'), status = $('.form__status'), note = $('.ready-note');
const good = f => !f.required || (f.id === 'f-reach' ? /@.+\.|(\d\D*){7}/.test(f.value) : f.value.trim());
function check(f, quiet) { const err = $('#' + f.id + '-err'); if (!err) return true; const ok = good(f); if (ok) { f.removeAttribute('aria-invalid'); err.hidden = true; } else if (!quiet) { f.setAttribute('aria-invalid', 'true'); err.hidden = false; } return ok; }
const text = () => [...form.elements].filter(f => f.name && f.value.trim()).map(f => `${f.labels[0].textContent}: ${f.value.trim()}`).join('\n') + (setup.count() ? `\nSee it in 3D: ${setup.link()}` : '');
form.addEventListener('input', e => { check(e.target, true); note.hidden = true; status.textContent = ''; });
form.addEventListener('submit', async e => {
  e.preventDefault(); const bad = [...form.elements].filter(f => f.name && !check(f));
  if (bad.length) { status.textContent = bad.length === 1 ? '1 field to fix.' : `${bad.length} fields to fix.`; return bad[0].focus(); }
  const to = form.dataset.endpoint;   // a form service's address: with it, requests are sent; without it, they are written out to copy
  if (to) { status.textContent = 'Sending…'; const d = new FormData(form); d.set('link', setup.link()); try { const r = await fetch(to, { method: 'POST', body: d, headers: { Accept: 'application/json' } }); if (!r.ok) throw 0; form.reset(); status.textContent = 'Sent. We will get back to you.'; } catch { status.textContent = 'Not sent: the connection failed. Your words are still here; try again.'; } return; }
  status.textContent = 'Your request is ready.'; note.hidden = false;
});
$('[data-copy]').addEventListener('click', async e => { try { await navigator.clipboard.writeText(text()); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Copy failed'; } setTimeout(() => { e.target.textContent = 'Copy request'; }, 2200); });
