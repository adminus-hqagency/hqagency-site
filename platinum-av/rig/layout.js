/* The builder's room in numbers: its size, the furniture that fills it and where each piece goes. No 3D here: the list works without it.
   Customers set the size in feet; everything else is in metres. x runs left to right with 0 in the middle, z from the back wall (BACK) to the front. */
export const SIZE0 = { w: 47, d: 32, h: 15 }, LIMITS = { w: [20, 120], d: [20, 120], h: [8, 40] };
const FT = 0.3048, BACK = -4.2, HW = SIZE0.w * FT / 2;
export const fitSize = s => Object.fromEntries(Object.keys(SIZE0).map(k => { const v = Math.round(Number(s?.[k])); return [k, Number.isFinite(v) && v ? Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], v)) : SIZE0[k]]; }));

/* half width and half depth on the floor; 0 = takes no floor space */
const FOOT = { speaker: [0.42, 0.4], sub: [0.38, 0.4], array: [0.6, 0.75], mic: [0.2, 0.2], wedge: [0.34, 0.28], board: [0.7, 0.45], led: [2.45, 0.35], screen: [1.65, 0.5], tv: [0.85, 0.35], camera: [0.35, 0.35], uplight: [0.2, 0], mover: [0.22, 0.22], truss: [0, 0], string: [0, 0], dj: [1.1, 0.75], booth: [0.42, 0.4], stage: [0, 0], podium: [0.32, 0.26] };
/* the lowest ceiling a tall piece stands under */
const TALL = { array: 4.15, led: 3.2, screen: 2.7, truss: 3.3 };

/* everything that follows from a room and its size in feet */
export function plan(room, size) {
  const W = size.w * FT, D = size.d * FT, open = room === 'outdoor', H = open ? 0 : size.h * FT, hw = W / 2, front = BACK + D, top = open ? 99 : H;
  // the modular pieces come in the size the room takes
  const sd = Math.min(3.2, D * 0.4), stage = { w: Math.min(8, W - 1.2), d: sd, h: 0.6, z: BACK + 0.25 + sd / 2 }, lip = stage.z + sd / 2;
  const truss = { w: Math.min(8.4, W - 0.8), h: Math.max(2.05, Math.min(3.9, top - 0.35)), z: lip - 0.2 };
  const string = { w: Math.min(18, W * 0.81), d: Math.min(14, D * 0.45), y: Math.min(4.2, top - 0.25), z: BACK + D * 0.492 }; string.rows = Math.max(3, Math.round(string.d / 1.1) + 1);
  const dance = { w: Math.min(4.8, W - 1.6), d: Math.min(3.4, D * 0.36) }; dance.z = lip + 0.2 + dance.d / 2;
  const p = { room, size, W, D, H, hw, back: BACK, front, open, stage, truss, string, dance, wash: Math.min(3.9, top - 0.3), tables: [], chairs: null, pews: null, fixed: [] };

  if (room === 'ballroom') {   // round tables from the side walls in, clear of the dance floor; the front corners stay open
    for (let z = front - 1.35, r = 0; z - 1.3 >= lip + 0.6; z -= 3, r++) for (let x = hw - 1.95, c = 0; x >= 1.5; x -= 3, c++) { if ((!r && !c) || (x - 1.3 < 2.5 && z - 1.3 < dance.z + dance.d / 2)) continue; p.tables.push([x, z], [-x, z]); }
    p.fixed = p.tables.map(([x, z]) => [x, z, 1.32, 1.32]);
  }
  const rows = sz => Math.max(0, Math.floor((front - 2.35) / sz) + 1), seats = (blocks, n, sz) => { if (n) for (const [a, b] of blocks) for (const s of [-1, 1]) p.fixed.push([s * (a + b) / 2, 1.5 + (n - 1) * sz / 2, (b - a) / 2 + 0.05, (n - 1) * sz / 2 + 0.4]); };
  if (room === 'meeting') {   // rows either side of a middle aisle, with another aisle every ten chairs
    const end = hw - Math.min(4.1, hw * 0.57), xs = [], blocks = []; for (let x = 1.05, n = 0; x <= end + 0.35; x += 0.58) { if (n && n % 10 === 0) x += 1.2; if (n % 10 === 0) blocks.push([x - 0.25, x + 0.25]); else blocks.at(-1)[1] = x + 0.25; xs.push(x); n++; }
    if (blocks.length > 1 && xs.length % 10 && xs.length % 10 < 3) { xs.length -= xs.length % 10; blocks.pop(); }   // no thin strip of seats by the wall
    p.chairs = { xs, rows: rows(0.95), z: 1.5, sz: 0.95 }; seats(blocks, p.chairs.rows, 0.95);
  }
  if (room === 'church') {
    const span = hw - 0.85 - Math.min(2.8, hw * 0.39), n = Math.ceil(span / 5.5), w = (span - (n - 1) * 1.3) / n, blocks = [...Array(n)].map((_, i) => [0.85 + i * (w + 1.3), 0.85 + i * (w + 1.3) + w]);
    p.pews = { w, xs: blocks.map(([a, b]) => (a + b) / 2), rows: rows(1.05), z: 1.5, sz: 1.05 }; seats(blocks, p.pews.rows, 1.05);
  }

  const near = x => Math.sign(x) * Math.min(Math.abs(x), hw - 0.75), wall = x => Math.sign(x) * Math.max(0.75, hw - HW + Math.abs(x)), deep = z => BACK + D * (z - BACK) / (SIZE0.d * FT), pair = (x, z, ry = 0) => [[-x, z, ry], [x, z, -ry]];
  p.slots = {
    stage: [[0, stage.z]], led: [[0, -3.55]], truss: [[0, truss.z]], string: [[0, string.z]], dance: [[0, dance.z]], dj: [[0, stage.z + 0.05], [0, lip + 0.15]],
    screen: pair(near(5.05), -3.3, 0.32), speaker: [...pair(near(3.4), lip + 0.5, 0.12), ...pair(near(6.3), lip + 0.05, 0.3), ...pair(wall(6.3), deep(2.4), 0.6)],
    sub: [...pair(near(2.45), lip + 0.5), ...pair(1.6, lip + 0.5)], array: pair(near(5.6), lip - 0.45, 0.08),
    mic: [[0, lip - 0.8], [1.1, lip - 0.9], [-1.1, lip - 0.9], [2.1, lip - 1]], wedge: [-0.75, 0.75, -2, 2].map(x => [x, lip - 0.33]),
    podium: pair(near(2.9), lip - 1, 0.15), board: pair(wall(5.7), front - 2.15, -0.25).reverse(), tv: [...pair(wall(6), deep(0.9), 0.7), [wall(-6), front - 2.15, 0.9]],
    camera: [[0, lip + 1.35, 3.14], ...pair(wall(6.4), deep(1.6), 2.4)], booth: [[wall(5.9), -2.3, -0.4], [wall(-5.9), -2.3, 0.4], [wall(5.9), 1, -0.7]],
    uplight: [6.3, 5.2, 4.1, 3, 1.9, 0.7].flatMap(x => [[-x * hw / HW, -3.78], [x * hw / HW, -3.78]]), mover: [3.4, 2.05, 0.7, 2.7].flatMap(x => [[-x * truss.w / 8.4, stage.z - 0.75], [x * truss.w / 8.4, stage.z - 0.75]]),
  };
  return p;
}

const foot = (key, p) => key === 'dance' ? [p.dance.w / 2, p.dance.d / 2] : FOOT[key];
/* the nearest point inside the walls */
export function clampTo(key, x, z, p) {
  const [w, d] = key === 'stage' || key === 'truss' ? [p[key].w / 2, key === 'stage' ? p.stage.d / 2 : 0.4] : foot(key, p), mx = Math.max(0, p.hw - Math.max(0.7, w + 0.1)), cx = Math.min(mx, Math.max(-mx, x));
  if (key === 'uplight') return [cx, -3.78];
  return [cx, Math.max(key === 'led' || key === 'screen' ? -3.6 : Math.max(-3.5, BACK + d + 0.1), Math.min(p.front - (key === 'screen' ? 2.25 : Math.max(0.6, d + 0.1)), z))];   // the projector stands two metres in front of its screen
}
const hits = (key, x, z, list, p) => {
  const [w, d] = foot(key, p); if (!w) return false;
  if (key !== 'uplight' && p.fixed.some(([a, b, c, e]) => Math.abs(x - a) < w + c && Math.abs(z - b) < d + e)) return true;
  return list.some(o => { if (key === 'uplight') return o.key === key && Math.abs(o.x - x) < 0.2; if (o.key === 'uplight') return false; if (key === 'dance' || o.key === 'dance') { if (o.key !== 'dance' && ['camera', 'mic', 'wedge'].includes(o.key)) return false; } const [a, b] = foot(o.key, p); return a && Math.abs(o.x - x) < w + a && Math.abs(o.z - z) < d + b; });
};
/* a piece's usual spot, else the nearest free one; tight = the floor is full */
export function place(key, list, p) {
  const all = p.slots[key].map(([x, z, ry = 0]) => [...clampTo(key, x, z, p), ry]); for (const [x, z, ry] of all) if (!hits(key, x, z, list, p)) return { x, z, ry, tight: false };
  let best = null, bd = 1e9; const [hx, hz] = all[0];
  for (let x = -p.hw; x <= p.hw; x += 0.4) for (let z = BACK; z <= p.front; z += 0.4) { const [a, b] = clampTo(key, x, z, p), d = (a - hx) ** 2 + (b - hz) ** 2; if (d < bd && !hits(key, a, b, list, p)) { bd = d; best = { x: a, z: b, ry: 0, tight: false }; } }
  return best || { x: hx, z: hz, ry: all[0][2], tight: true };
}
export const onStage = (o, d, p) => !['stage', 'truss', 'string', 'dance'].includes(o.key) && !!d && Math.abs(o.x - d.x) < p.stage.w / 2 - 0.1 && Math.abs(o.z - d.z) < p.stage.d / 2 + 0.02;
/* what the room is too low or too full for: { low: [[key, feet]], full: [key] } */
export function trouble(list, p) {
  const deck = list.find(o => o.key === 'stage'), low = new Map(), full = new Set();
  for (const o of list) { if (o.tight) full.add(o.key); if (TALL[o.key] && !p.open) { const need = TALL[o.key] + (onStage(o, deck, p) ? p.stage.h : 0); if (need > p.H + 0.01) low.set(o.key, Math.ceil(need / FT)); } }
  return { low: [...low], full: [...full] };
}
