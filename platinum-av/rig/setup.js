/* The setup builder: owns the list of pieces, draws its controls and keeps the 3D room (builder.js) in step. Works without 3D. */
import { GROUPS, ITEMS, ROOMS, PRESETS } from './catalog.js';
import { place, clampTo, plan, fitSize, trouble, SIZE0, LIMITS } from './layout.js';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const KEYS = Object.keys(ITEMS), COLORS = { '#e3221f': 'Red', '#ff9a3c': 'Amber', '#ffe2b8': 'Warm white', '#2f7cff': 'Blue', '#18b48a': 'Green', '#ff4f8b': 'Pink' };
const SIDES = { w: 'Width', d: 'Depth', h: 'Ceiling' };
const state = { room: 'ballroom', size: { ...SIZE0 }, mode: 'event', color: '#ff9a3c', list: [] };
let p = plan(state.room, state.size), drag = null, ids = 1, sel = null, api = null, host = null, rig = null, calm = false, dark = false;
const n = k => state.list.filter(o => o.key === k).length, r2 = v => Math.round(v * 100) / 100;

export const count = () => state.list.length;
export function add(key, wait = 0, quiet = false) {
  if (n(key) >= ITEMS[key].max) return false;
  const o = { id: ids++, key, ...place(key, state.list, p), auto: true, wait }; state.list.push(o); if (!quiet) { sel = o.id; draw(); } return true;
}
function drop(id) { state.list = state.list.filter(o => o.id !== id); if (sel === id) sel = null; draw(); }
export function preset(k) {
  const ready = PRESETS[k]; state.list = []; sel = null; room(ready.room, true); state.mode = k === 'church' ? 'buy' : 'event'; if (k === 'wedding') state.color = '#ff9a3c'; if (k === 'live') state.color = '#e3221f';
  let w = 0.15; for (const [key, q] of Object.entries(ready.items)) for (let i = 0; i < q; i++) { add(key, w, true); w += 0.09; } draw();
}
function room(k, quiet) { state.room = k; if (!quiet) for (const o of state.list) o.auto = true; settle(); if (!quiet) draw(); }
/* a new room or size: pieces the customer moved stay where they put them, the rest find their usual spots again */
function settle() {
  p = plan(state.room, state.size); const down = [];
  for (const o of state.list) if (!o.auto) { [o.x, o.z] = clampTo(o.key, o.hx ?? o.x, o.hz ?? o.z, p); o.tight = false; down.push(o); }
  for (const o of state.list) if (o.auto) { Object.assign(o, place(o.key, down, p), { wait: 0 }); down.push(o); }
}
function resize(size) { state.size = fitSize(size); settle(); draw(); }
const sized = () => Object.keys(SIZE0).some(k => (k !== 'h' || !p.open) && state.size[k] !== SIZE0[k]);

/* ---- a link that holds the setup ---- */
const pack = () => btoa(JSON.stringify([state.room, state.mode, state.color, state.list.map(o => [KEYS.indexOf(o.key), r2(o.x), r2(o.z), r2(o.ry), o.auto ? 1 : 0]), Object.values(state.size)])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unpack(code) {
  try { const [r, m, c, l, s] = JSON.parse(atob(code.replace(/-/g, '+').replace(/_/g, '/'))); if (!ROOMS[r] || !Array.isArray(l)) return false; const seen = {};
    state.room = r; state.size = fitSize(Array.isArray(s) ? { w: s[0], d: s[1], h: s[2] } : null); p = plan(r, state.size); state.mode = m === 'buy' ? 'buy' : 'event'; state.color = COLORS[c] ? c : '#ff9a3c'; state.list = l.slice(0, 80).filter(([k, x, z, a]) => KEYS[k] && [x, z, a].every(Number.isFinite) && (seen[k] = (seen[k] || 0) + 1) <= ITEMS[KEYS[k]].max).map(([k, x, z, ry, auto]) => { const [cx, cz] = clampTo(KEYS[k], x, z, p); return { id: ids++, key: KEYS[k], x: cx, z: cz, ry, auto: auto === 1 }; }); settle(); return true;
  } catch { return false; }
}
export const link = () => `${location.origin}${location.pathname}#setup=${pack()}`;
const feet = () => p.open ? `${state.size.w} by ${state.size.d} ft` : `${state.size.w} by ${state.size.d} ft, ${state.size.h} ft ceiling`;
const summary = () => KEYS.filter(n).map(k => `${n(k)} × ${ITEMS[k].name}`).join(', ');

/* ---- the page ---- */
function draw() {
  const c = state.list.length; $$('.piece').forEach(li => { const k = li.dataset.key, q = n(k); $('output', li).textContent = q; $('[data-less]', li).disabled = !q; $('[data-more]', li).disabled = q >= ITEMS[k].max; li.classList.toggle('is-in', q > 0); });
  $('[data-count]').textContent = c === 1 ? '1 piece' : `${c} pieces`; $('[data-names]').textContent = summary(); $('.room__empty').hidden = c > 0;
  $$('[data-room]').forEach(b => { const on = b.dataset.room === state.room; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); $$('[data-mode]').forEach(b => { const on = b.dataset.mode === state.mode; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); $$('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === state.color)));
  $('.mode__line').textContent = state.mode === 'buy' ? 'We quote the equipment for you to own, and the install if you want one.' : 'We bring it, set it up, run it and take it down.';
  const o = state.list.find(q => q.id === sel), bar = $('.room__pick'); bar.hidden = !o; if (o) $('span', bar).textContent = ITEMS[o.key].name; $('[data-do="turn"]').hidden = !!o && ['uplight', 'string', 'truss', 'stage', 'dance'].includes(o.key);
  $('#f-setup').value = c ? `${state.mode === 'buy' ? 'To buy' : 'For an event'}, ${ROOMS[state.room].toLowerCase()}${sized() ? ` (${feet()})` : ''}: ${summary()}` : ''; if (state.mode === 'buy') $('#f-need').value = 'Buying a system'; else if ($('#f-need').value === 'Buying a system') $('#f-need').value = 'Wedding';
  for (const k in SIDES) { const v = state.size[k], [s, i] = $$(`[data-side="${k}"]`); s.value = v; s.setAttribute('aria-valuetext', `${v} feet`); s.style.setProperty('--at', `${(v - LIMITS[k][0]) / (LIMITS[k][1] - LIMITS[k][0]) * 100}%`); if (i !== document.activeElement) i.value = v; }
  $('.size__row--h').hidden = p.open; $('#size-h').textContent = p.open ? 'Area size' : 'Room size'; $('[data-do="usual"]').hidden = !sized();
  const { low, full } = trouble(state.list, p), fit = $('.room__fit'), said = [low.length && `Needs a higher ceiling: ${low.map(([k, f]) => `${ITEMS[k].name} (${f} ft)`).join(', ')}.`, full.length && `No floor space left for: ${full.map(k => ITEMS[k].name).join(', ')}.`].filter(Boolean).join(' '); if (fit.textContent !== said) fit.textContent = said; fit.hidden = !said;
  if (api) { api.plan(p); api.color(state.color); api.sync(state.list); api.select(sel); if (!drag) api.focus(sel); rig.poke(host); }
  try { c ? localStorage.setItem('pav-setup', pack()) : localStorage.removeItem('pav-setup'); } catch { /* private window: the setup lasts as long as the page */ }
}
const radios = (box, pick) => box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const all = $$('[role="radio"]', box), b = all[(all.indexOf(document.activeElement) + d + all.length) % all.length]; b.focus(); pick(b); });
export function init() {
  $('.build__grid').hidden = false; host = $('.room');
  $('.room__top').innerHTML = Object.entries(ROOMS).map(([k, v]) => `<button type="button" role="radio" data-room="${k}">${v}</button>`).join('');
  $('.ready').innerHTML = `<span>Start from</span>` + Object.entries(PRESETS).map(([k, p]) => `<button type="button" data-ready="${k}">${p.name}</button>`).join('');
  $('.kit').innerHTML = GROUPS.map(g => `<section><h3>${g}</h3>${g === 'Lighting' ? `<div class="hues" role="group" aria-label="Light color">${Object.entries(COLORS).map(([c, l]) => `<button type="button" data-color="${c}" aria-label="${l}" style="--c:${c}"></button>`).join('')}</div>` : ''}<ul>${KEYS.filter(k => ITEMS[k].group === g).map(k => `<li class="piece" data-key="${k}"><button type="button" class="piece__main" data-pick><img src="rig/stills/item-${k}.webp" alt="" width="240" height="240" loading="lazy"><span><b>${ITEMS[k].name}</b><small>${ITEMS[k].line}</small></span></button><div class="step"><button type="button" data-less aria-label="Remove one: ${ITEMS[k].name}">−</button><output aria-label="${ITEMS[k].name} in your setup">0</output><button type="button" data-more aria-label="Add one: ${ITEMS[k].name}">+</button></div></li>`).join('')}</ul></section>`).join('');
  $('.size__rows').innerHTML = Object.entries(SIDES).map(([k, l]) => `<div class="size__row size__row--${k}"><label for="size-${k}">${l}</label><input type="range" data-side="${k}" min="${LIMITS[k][0]}" max="${LIMITS[k][1]}" aria-label="${l} in feet"><span><input type="number" inputmode="numeric" id="size-${k}" data-side="${k}" min="${LIMITS[k][0]}" max="${LIMITS[k][1]}" autocomplete="off" aria-describedby="size-unit"><i aria-hidden="true">ft</i></span></div>`).join('');
  const box = $('.size'); let off = 0; const show = (v, ms = 0) => { clearTimeout(off); if (v) { api?.measure(true); rig?.poke(host); } if (!v || ms) off = setTimeout(() => { if (box.contains(document.activeElement) && document.activeElement.type === 'number') return; api?.measure(false); rig?.poke(host); }, ms); };
  box.addEventListener('input', e => { const k = e.target.dataset.side, v = Number(e.target.value); if (!k || (e.target.type === 'number' && !(v >= LIMITS[k][0] && v <= LIMITS[k][1]))) return; resize({ ...state.size, [k]: v }); show(true, 2500); });
  box.addEventListener('change', e => { const k = e.target.dataset.side; if (!k || e.target.type !== 'number') return; resize({ ...state.size, [k]: e.target.value === '' ? state.size[k] : e.target.value }); e.target.value = state.size[k]; });   // out of range: the nearest size that works
  box.addEventListener('focusin', () => show(true)); box.addEventListener('focusout', () => show(false, 1200)); box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(true); }); box.addEventListener('pointerleave', () => show(false, 900));
  const pickRoom = b => { room(b.dataset.room); }, pickMode = b => { state.mode = b.dataset.mode; draw(); }; radios($('.room__top'), pickRoom); radios($('.mode'), pickMode);
  $('#build').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, li = b.closest('.piece'), k = li?.dataset.key;
    if (d.room) pickRoom(b); else if (d.mode) pickMode(b); else if (d.ready) preset(d.ready); else if (d.color) { state.color = d.color; draw(); }
    else if ('more' in d) add(k); else if ('less' in d) { const o = state.list.filter(q => q.key === k).pop(); if (o) drop(o.id); }
    else if ('pick' in d) { const own = state.list.filter(q => q.key === k), i = own.findIndex(q => q.id === sel); if (own.length) { sel = own[(i + 1) % own.length].id; draw(); } else add(k); }
    else if (d.do === 'usual') { resize(SIZE0); $('#size-w').focus({ preventScroll: true }); }
    else if (d.do === 'remove') drop(sel); else if (d.do === 'turn') turn(); else if (d.do === 'clear') { state.list = []; sel = null; draw(); }
    else if (d.do === 'link') navigator.clipboard.writeText(link()).then(() => say(b, 'Copied'), () => say(b, 'Copy failed'));
    else if (d.view === 'lights') { dark = !dark; b.setAttribute('aria-pressed', String(dark)); api?.dark(dark); rig?.poke(host); } else if (d.view) { api?.zoom(d.view === 'in' ? 0.82 : 1.22); rig?.poke(host); }
  });
  const from = () => { const m = location.hash.match(/^#setup=([\w-]+)/); if (m && unpack(m[1])) { sel = null; draw(); $('#build').scrollIntoView(); return true; } return false; };
  let saved = null; try { saved = localStorage.getItem('pav-setup'); } catch { /* no storage */ }
  if (!from()) { if (!saved || !unpack(saved)) preset('wedding'); draw(); } addEventListener('hashchange', from);
}
const say = (b, t) => { const o = b.dataset.was ||= b.textContent; b.textContent = t; setTimeout(() => { b.textContent = o; }, 2000); };
const cur = () => state.list.find(o => o.id === sel);
function turn() { const o = cur(); if (o) { o.ry += Math.PI / 4; o.auto = false; draw(); } }
function move(o, x, z) { if (o.key === 'string') return; [o.x, o.z] = clampTo(o.key, x, z, p); o.hx = o.x; o.hz = o.z; o.auto = o.tight = false; }

/* no 3D here: say so, and drop the controls that only move the view */
export function flat() { api = null; $('.room').classList.add('is-flat'); $('.room__none').hidden = false; }

/* ---- the 3D room ---- */
export function pause(v) { calm = v; if (api) { api.calm(v); rig.poke(host); } }
export function engine(e, still) {
  rig = e; calm = still; host.onframe = s => { if (api) return; api = s.api; api.calm(calm); draw(); };
  const at = ev => { const b = host.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2]; };
  host.addEventListener('pointerdown', ev => { if (!api || ev.button || ev.target.closest('button, a')) return; const p = at(ev), id = api.pick(...p), touch = ev.pointerType !== 'mouse';
    drag = { x: ev.clientX, y: ev.clientY, id, moved: false, own: id != null && (!touch || id === sel) }; if (drag.own) { const o = state.list.find(q => q.id === id), f = api.floor(...p, api.lift(o)); drag.dx = f ? o.x - f.x : 0; drag.dz = f ? o.z - f.z : 0; sel = id; draw(); } });
  // a finger on the picked piece moves it; anywhere else it scrolls the page or turns the room
  host.addEventListener('touchstart', ev => { if (!api || ev.touches.length > 1 || sel == null || ev.target.closest('button')) return; if (api.pick(...at(ev.touches[0])) === sel) ev.preventDefault(); }, { passive: false });
  addEventListener('pointermove', ev => { if (!drag) { if (api && ev.pointerType === 'mouse' && host.contains(ev.target)) host.style.cursor = api.pick(...at(ev)) != null ? 'grab' : ''; return; } const mx = ev.clientX - drag.x, my = ev.clientY - drag.y; if (!drag.moved && Math.hypot(mx, my) < 5) return; drag.moved = true;
    if (drag.own) { const o = cur(), f = o && api.floor(...at(ev), api.lift(o)); if (f) { move(o, f.x + drag.dx, f.z + drag.dz); rig.poke(host); } host.style.cursor = 'grabbing'; } else { api.orbit(-ev.movementX * 0.006, ev.pointerType === 'mouse' ? ev.movementY * 0.004 : 0); rig.poke(host); } });
  const up = () => { if (!drag) return; if (!drag.moved) sel = drag.id; drag = null; draw(); host.style.cursor = ''; }; addEventListener('pointerup', up); addEventListener('pointercancel', () => { drag = null; });
  host.addEventListener('keydown', ev => { if (ev.target !== host) return; const o = cur(), s = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }[ev.key]; if (!o) return; if (s) { ev.preventDefault(); move(o, o.x + s[0], o.z + s[1]); draw(); } else if (ev.key === 'r' || ev.key === 'R') turn(); else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); drop(o.id); } });
}
