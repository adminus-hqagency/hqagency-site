/* The websites shown on the 3D screens. Four made-up businesses, each with its own look, drawn on canvas.
   Every option in the home page builder adds a real section here, so visitors see what they are paying for.
   desktop() works in a 1440-unit wide page, phonePage() in a 390-unit one. Both return where each section starts. */
export const BIZ = {
  detail: { label: 'Auto detailing', name: 'Ridgeline', tail: 'Detail Co.', img: 'obj-car', layout: 'side', font: '"Inter Tight", sans-serif', w: 800, caps: false,
    c: { bg: '#f5f3ee', fg: '#10231f', soft: '#53625e', hero: '#17443b', heroFg: '#ffffff', heroSoft: '#c5d6d1', accent: '#f1ede2', accentFg: '#10231f', card: '#ffffff', line: '#d9d6cc' },
    kicker: 'Mobile detailing in the Tri-Cities', head: ['Showroom shine,', 'in your driveway.'], sub: 'Hand wash, interior deep clean and ceramic coating at your home or work.', cta: 'Book a detail', items: [['Express wash', '$49'], ['Interior detail', '$149'], ['Full detail', '$249'], ['Ceramic coating', 'from $599']], itemsHead: 'Detail packages', shots: ['Black coupe, two-step polish', 'Truck interior, steam clean', 'Ceramic on a daily driver'],
    est: ['Vehicle', 'SUV', 'Package', 'Full detail', '$279'], pages: ['Packages', 'Ceramic', 'Gallery', 'About', 'Reviews', 'Areas', 'Fleet', 'FAQ', 'Contact'], q: 'Do you come to Pasco?', a: ['Yes. We detail at homes and', 'workplaces in Pasco, Kennewick', 'and Richland.'] },
  barber: { label: 'Barber shop', name: 'Third Street', tail: 'Barber', img: 'obj-chair', layout: 'poster', font: '"Inter Tight", sans-serif', w: 900, caps: true,
    c: { bg: '#efe7da', fg: '#1b1512', soft: '#6a5d52', hero: '#8f2f1f', heroFg: '#fbf1e2', heroSoft: '#f0cdb9', accent: '#1b1512', accentFg: '#fbf1e2', card: '#f8f2e8', line: '#d8cbb8' },
    kicker: 'Walk in or book a chair', head: ['Good cuts.', 'No waiting.'], sub: 'Fades, tapers, beard trims and hot towel shaves, six days a week.', cta: 'Book a chair', items: [['Haircut', '$32'], ['Skin fade', '$38'], ['Beard trim', '$20'], ['Hot towel shave', '$40']], itemsHead: 'The menu', shots: ['Mid fade', 'Classic taper', 'Beard and line-up'],
    est: ['Service', 'Skin fade', 'Add', 'Beard trim', '$54'], pages: ['Menu', 'Barbers', 'Cuts', 'Hours', 'About', 'Products', 'Gift cards', 'Jobs', 'Contact'], q: 'Do you take walk-ins?', a: ['Yes, any time a chair is open.', 'Booking holds your spot, and', 'Tuesday mornings are quiet.'] },
  bakery: { label: 'Bakery', name: 'Juniper', tail: 'Bakery', img: 'obj-cake', layout: 'plate', font: 'Georgia, "Times New Roman", serif', w: 400, caps: false,
    c: { bg: '#fbf6f1', fg: '#3a2030', soft: '#7a6370', hero: '#f1d3cf', heroFg: '#4a1f33', heroSoft: '#7d4a5c', accent: '#4a1f33', accentFg: '#fff3ee', card: '#ffffff', line: '#e8d8d2' },
    kicker: 'Baked before sunrise', head: ['Cakes worth', 'the crumbs'], sub: 'Celebration cakes, bread and pastry from a small kitchen downtown.', cta: 'Order a cake', items: [['Berry layer cake', '$58'], ['Sourdough loaf', '$9'], ['Butter croissant', '$4'], ['Dozen cookies', '$22']], itemsHead: 'In the case today', shots: ['Wedding, three tiers', 'Morning buns', 'First birthday'],
    est: ['Serves', '20 people', 'Style', 'Berry layer', '$96'], pages: ['Cakes', 'Bread', 'Order', 'Weddings', 'About', 'Hours', 'Catering', 'Classes', 'Contact'], q: 'Can I order for Saturday?', a: ['Yes. Cakes need two days,', 'so order by Thursday noon', 'for a Saturday pickup.'] },
  build: { label: 'Home repair', name: 'Basalt', tail: 'Home Repair', img: 'obj-house', layout: 'band', font: '"Familjen Grotesk", sans-serif', w: 700, caps: false,
    c: { bg: '#f3f5f7', fg: '#13202e', soft: '#52606e', hero: '#dbe6ee', heroFg: '#13202e', heroSoft: '#40505f', accent: '#1f4e79', accentFg: '#ffffff', card: '#ffffff', line: '#d3dbe2' },
    kicker: 'Licensed and local', head: ['The to-do list,', 'done this week.'], sub: 'Decks, doors, drywall and repairs, with a written price before we start.', cta: 'Get a price', items: [['Door repair', 'from $120'], ['Drywall patch', 'from $150'], ['Deck repair', 'from $400'], ['Fence section', 'from $280']], itemsHead: 'What we fix', shots: ['Cedar deck rebuild', 'Front door swap', 'Kitchen drywall'],
    est: ['Job', 'Deck repair', 'Size', '120 sq ft', '$640'], pages: ['Repairs', 'Projects', 'Areas', 'About', 'Reviews', 'Decks', 'Doors', 'FAQ', 'Contact'], q: 'Do you give free quotes?', a: ['Yes. Send a photo and a short', 'note, and you get a written', 'price within a day.'] },
};
const UI = '"Familjen Grotesk", system-ui, sans-serif';
const imgs = {};
/* the object pictures are drawn by the 3D kit itself (scene/stills/obj-*.webp) */
let ready = null;
export function loadPictures(done) {
  ready ||= Promise.all(Object.values(BIZ).map((b) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = new URL(`./stills/${b.img}.webp`, import.meta.url).href; imgs[b.img] = i; })));
  return ready.then(() => done?.());
}
const ok = (i) => i && i.complete && i.naturalWidth;

/* ---------- drawing helpers: everything in page units ---------- */
function pen(x, k) {
  x.setTransform(k, 0, 0, k, 0, 0); x.textBaseline = 'alphabetic';
  const f = { x,
    box(X, Y, W, H, c, r = 0) { x.fillStyle = c; if (!r) return x.fillRect(X, Y, W, H); x.beginPath(); x.roundRect(X, Y, W, H, r); x.fill(); },
    line(X, Y, W, H, c, r = 0, t = 1.5) { x.strokeStyle = c; x.lineWidth = t; x.beginPath(); x.roundRect(X, Y, W, H, r); x.stroke(); },
    t(s, X, Y, size, c, { w = 500, font = UI, a = 'left', track = 0, max } = {}) { x.font = `${w} ${size}px ${font}`; x.fillStyle = c; x.textAlign = a; if ('letterSpacing' in x) x.letterSpacing = track * size + 'px'; x.fillText(s, X, Y, max); const m = x.measureText(s).width; if ('letterSpacing' in x) x.letterSpacing = '0px'; return m; },
    wrap(s, X, Y, W, size, lh, c, o = {}) { x.font = `${o.w || 500} ${size}px ${o.font || UI}`; let l = '', y = Y; for (const q of s.split(' ')) { if (x.measureText(l + q).width > W && l) { f.t(l.trim(), X, y, size, c, o); l = ''; y += lh; } l += q + ' '; } f.t(l.trim(), X, y, size, c, o); return y; },
    pic(key, X, Y, W, H, { sx = 0, sy = 0, sw = 1, sh = 1 } = {}) { const i = imgs[key]; if (!ok(i)) return; const iw = i.naturalWidth * sw, ih = i.naturalHeight * sh, s = Math.min(W / iw, H / ih); x.drawImage(i, i.naturalWidth * sx, i.naturalHeight * sy, iw, ih, X + (W - iw * s) / 2, Y + (H - ih * s) / 2, iw * s, ih * s); },
    clip(X, Y, W, H, fn, r = 0) { x.save(); x.beginPath(); x.roundRect(X, Y, W, H, r); x.clip(); fn(); x.restore(); },
  };
  return f;
}
const head = (b, s) => (b.caps ? s.toUpperCase() : s);
const HT = (b) => ({ w: b.w, font: b.font, track: b.caps ? -0.035 : b.w < 500 ? -0.02 : -0.03 });

/* the shop's mark: with the brand kit it gets a drawn logo, without one its name in plain type */
function logo(p, b, X, Y, s, c, kit) {
  let o = 0; const x = p.x;
  if (kit) {
    o = s * 1.42; x.save(); x.translate(X, Y - s * 0.86); x.fillStyle = c; x.strokeStyle = c; x.lineWidth = s * 0.13; x.beginPath();
    if (b === BIZ.detail) { x.moveTo(s * 0.5, 0); x.bezierCurveTo(s * 0.5, 0, s * 0.02, s * 0.5, s * 0.06, s * 0.72); x.arc(s * 0.5, s * 0.66, s * 0.44, Math.PI * 0.95, 0.05 * Math.PI, true); x.bezierCurveTo(s * 0.98, s * 0.5, s * 0.5, 0, s * 0.5, 0); x.fill(); }
    else if (b === BIZ.barber) { for (let i = 0; i < 3; i++) { x.moveTo(s * 0.08, s * (0.42 + i * 0.3)); x.lineTo(s * 0.86, s * (0.1 + i * 0.3)); } x.lineWidth = s * 0.17; x.stroke(); }
    else if (b === BIZ.bakery) { for (let i = 0; i < 6; i++) { x.save(); x.translate(s * 0.5, s * 0.52); x.rotate(i * Math.PI / 3); x.beginPath(); x.ellipse(0, -s * 0.28, s * 0.12, s * 0.24, 0, 0, 7); x.fill(); x.restore(); } }
    else { x.moveTo(0, s * 1.05); x.lineTo(0, s * 0.45); x.lineTo(s * 0.5, 0); x.lineTo(s, s * 0.45); x.lineTo(s, s * 1.05); x.lineTo(s * 0.66, s * 1.05); x.lineTo(s * 0.66, s * 0.62); x.lineTo(s * 0.34, s * 0.62); x.lineTo(s * 0.34, s * 1.05); x.closePath(); x.fill(); }
    x.restore();
  }
  p.t(kit ? head(b, b.name) : `${b.name} ${b.tail}`, X + o, Y, kit ? s * 1.12 : s * 0.92, c, kit ? HT(b) : { w: 600 });
}
const btn = (p, s, X, Y, W, H, bg, fg, size = 19) => { p.box(X, Y, W, H, bg, 3); p.t(s, X + W / 2, Y + H / 2 + size * 0.35, size, fg, { w: 700, a: 'center' }); };
const stars = (p, X, Y, s, c) => { const x = p.x; x.fillStyle = c; for (let i = 0; i < 5; i++) { x.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? s * 0.22 : s * 0.5; x[j ? 'lineTo' : 'moveTo'](X + s * 0.5 + i * s * 1.15 + Math.cos(a) * r, Y + Math.sin(a) * r); } x.fill(); } };

/* small scenes for the gallery: the business's own object, cropped and tinted three ways */
function shot(p, b, i, X, Y, W, H) {
  const g = [b.c.hero, b.c.fg, b.c.line][i % 3]; p.clip(X, Y, W, H, () => { p.box(X, Y, W, H, g); const k = [1.35, 1.9, 1.15][i % 3], dx = [-0.12, 0.28, 0][i % 3]; p.pic(b.img, X + W * dx - W * (k - 1) / 2, Y - H * (k - 1) / 2 + H * 0.04, W * k, H * k); }, 3);
}

/* ================================================================ the desktop page */
export function desktop(x, W, name, o = {}) {
  const b = BIZ[name], c = b.c, p = pen(x, W / 1440), at = { top: 0 }; let y = 0; p.box(0, 0, 1440, 4400, c.bg);
  /* nav: as many links as the package has pages, up to what fits */
  const darkNav = b.layout === 'poster', nb = darkNav ? c.hero : c.bg, nf = darkNav ? c.heroFg : c.fg; p.box(0, 0, 1440, 92, nb);
  logo(p, b, 64, 57, 28, nf, o.brand); const links = b.pages.slice(0, Math.min(6, Math.max(2, (o.pages || 3) - 1))); let lx = 1376 - 196 - 40; [...links].reverse().forEach((l) => { x.font = `600 18px ${UI}`; const w = x.measureText(l).width; lx -= w; p.t(l, lx, 53, 18, nf, { w: 600 }); lx -= 34; });
  btn(p, o.booking ? b.cta : 'Call us', 1376 - 196, 22, 196, 48, darkNav ? c.heroFg : c.accent === '#f1ede2' ? c.hero : c.accent, darkNav ? c.hero : c.accent === '#f1ede2' ? '#fff' : c.accentFg, 18);
  /* hero, four layouts */
  y = 92; const H = 520, h1 = HT(b);
  if (b.layout === 'side') { const g = x.createRadialGradient(1050, y + 300, 40, 1050, y + 300, 760); g.addColorStop(0, '#2b6a5c'); g.addColorStop(1, '#0f2f28'); p.box(0, y, 1440, H, g); p.t(b.kicker, 64, y + 96, 20, c.heroSoft, { w: 600 }); b.head.forEach((l, i) => p.t(l, 60, y + 180 + i * 76, 78, c.heroFg, h1)); p.wrap(b.sub, 64, y + 320, 470, 22, 32, c.heroSoft); btn(p, o.booking ? b.cta : 'Call for a time', 64, y + 392, 210, 60, c.accent, c.accentFg, 20); p.line(290, y + 392, 190, 60, 'rgba(255,255,255,.5)', 3); p.t('See packages', 385, y + 429, 20, '#fff', { w: 700, a: 'center' }); p.pic(b.img, 742, y + 96, 660, 350); }
  if (b.layout === 'poster') { p.box(0, y, 1440, H, c.hero); b.head.forEach((l, i) => p.t(l.toUpperCase(), 56, y + 178 + i * 158, 184, c.heroFg, { ...h1, w: 900, track: -0.055, max: 1010 })); p.pic(b.img, 930, y - 70, 470, 610); p.wrap(b.sub, 64, y + 412, 520, 22, 31, c.heroSoft); btn(p, o.booking ? b.cta : 'Call the shop', 640, y + 388, 200, 60, c.accent, c.accentFg, 20); }
  if (b.layout === 'plate') { p.box(0, y, 1440, H, c.hero); p.box(0, y, 720, H, c.bg); p.pic(b.img, 760, y + 26, 640, 470); p.t(b.kicker, 64, y + 110, 21, c.soft, { font: b.font, w: 'italic 400' }); b.head.forEach((l, i) => p.t(l, 60, y + 204 + i * 88, 92, c.heroFg, h1)); p.wrap(b.sub, 64, y + 352, 520, 22, 32, c.soft); btn(p, o.booking ? b.cta : 'Call to order', 64, y + 416, 200, 58, c.accent, c.accentFg, 20); }
  if (b.layout === 'band') { p.box(0, y, 1440, H, c.hero); p.box(0, y + H - 74, 1440, 74, '#c3d2bd'); p.pic(b.img, 640, y + 6, 800, 505); p.t(b.kicker, 64, y + 92, 20, c.heroSoft, { w: 700 }); b.head.forEach((l, i) => p.t(l, 60, y + 176 + i * 78, 80, c.heroFg, h1)); p.wrap(b.sub, 64, y + 308, 460, 22, 32, c.heroSoft); btn(p, o.booking ? b.cta : 'Call for a price', 64, y + 366, 200, 60, c.accent, c.accentFg, 20); }
  y += H;
  /* what they sell */
  p.t(b.itemsHead, 64, y + 74, 40, c.fg, HT(b)); b.items.forEach(([n, pr], i) => { const X = 64 + i * 334; p.box(X, y + 104, 310, 150, c.card, 4); p.line(X, y + 104, 310, 150, i === 2 ? c.fg : c.line, 4, i === 2 ? 2.5 : 1.5); p.t(n, X + 24, y + 150, 22, c.fg, { w: 700 }); p.t(pr, X + 24, y + 214, 34, c.fg, HT(b)); }); y += 310;
  if (o.interactive) { at.interactive = y; p.box(0, y, 1440, 380, c.card); p.t('Price your job', 64, y + 92, 50, c.fg, HT(b)); p.wrap('Pick two things and see the number before you call.', 64, y + 144, 400, 22, 32, c.soft); const e = b.est; [[e[0], e[1]], [e[2], e[3]]].forEach(([l, v], i) => { p.t(l, 600, y + 72 + i * 130, 18, c.soft, { w: 600 }); for (let j = 0; j < 3; j++) { p.box(600 + j * 150, y + 88 + i * 130, 138, 60, j === 1 ? c.fg : c.bg, 3); if (j !== 1) p.box(630 + j * 150, y + 114 + i * 130, 78, 8, c.line, 4); } p.t(v, 819, y + 125 + i * 130, 18, c.bg, { w: 700, a: 'center', max: 126 }); }); p.box(1100, y + 88, 276, 190, c.hero, 4); p.t('Your estimate', 1124, y + 130, 19, c.heroSoft, { w: 600 }); p.t(e[4], 1124, y + 212, 72, c.heroFg, HT(b)); y += 380; }
  if (o.gallery) { at.gallery = y; p.t('Recent work', 64, y + 92, 50, c.fg, HT(b)); [[64, 640], [724, 316], [1060, 316]].forEach(([X, w], i) => { shot(p, b, i, X, y + 130, w, 330); p.t(b.shots[i], X, y + 494, 19, c.soft, { w: 600 }); }); y += 550; }
  if (o.booking) { at.booking = y; p.box(0, y, 1440, 520, c.hero); p.t('Pick a time', 64, y + 100, 60, c.heroFg, HT(b)); p.wrap('Open times only. You get a confirmation by email, and the shop gets the details.', 64, y + 154, 430, 22, 32, c.heroSoft); calendar(p, b, 600, y + 52, 776); y += 520; }
  if (o.seo) { at.seo = y; p.t('Where we work', 64, y + 92, 50, c.fg, HT(b)); ['Kennewick', 'Richland', 'Pasco', 'West Richland'].forEach((s, i) => { p.box(64, y + 126 + i * 66, 420, 54, c.card, 3); p.line(64, y + 126 + i * 66, 420, 54, c.line, 3); p.t(s, 86, y + 160 + i * 66, 21, c.fg, { w: 700 }); }); map(p, 524, y + 60, 852, 336, c); y += 450; }
  p.box(0, y, 1440, 210, c.fg); logo(p, b, 64, y + 92, 30, c.bg, o.brand); p.t('Kennewick, WA', 64, y + 136, 20, c.line, { w: 500 }); p.t('Call', 1130, y + 92, 20, c.bg, { w: 700 }); p.t('Email', 1210, y + 92, 20, c.bg, { w: 700 }); p.t('Directions', 1290, y + 92, 20, c.bg, { w: 700 }); y += 210;
  return { height: y, at };
}
function calendar(p, b, X, Y, W) {
  const c = b.c, s = W / 776; p.box(X, Y, W, 416 * s, c.card, 4); p.t('December', X + 32 * s, Y + 54 * s, 26 * s, c.fg, { w: 700 }); const cell = 56 * s;
  'SMTWTFS'.split('').forEach((d, i) => p.t(d, X + 32 * s + i * cell + cell / 2, Y + 96 * s, 16 * s, c.soft, { w: 700, a: 'center' })); for (let i = 0; i < 28; i++) { const cx = X + 32 * s + (i % 7) * cell, cy = Y + 112 * s + Math.floor(i / 7) * 62 * s, on = i === 18, off = i < 8 || i % 7 === 0; if (on) p.box(cx + 4 * s, cy, cell - 8 * s, 50 * s, c.fg, 3); p.t(String(i + 1), cx + cell / 2, cy + 33 * s, 20 * s, on ? c.card : off ? c.line : c.fg, { w: 700, a: 'center' }); }
  ['8:00', '9:30', '11:00', '1:00', '2:30', '4:00'].forEach((h, i) => { const cx = X + 460 * s + (i % 2) * 146 * s, cy = Y + 78 * s + Math.floor(i / 2) * 72 * s, on = i === 2, off = i === 0 || i === 5; p.box(cx, cy, 134 * s, 58 * s, on ? c.hero : c.card, 3); if (!on) p.line(cx, cy, 134 * s, 58 * s, c.line, 3); p.t(h, cx + 67 * s, cy + 37 * s, 20 * s, on ? c.heroFg : off ? c.line : c.fg, { w: 700, a: 'center' }); }); btn(p, b.cta, X + 460 * s, Y + 314 * s, 280 * s, 66 * s, c.fg, c.card, 20 * s);
}
function map(p, X, Y, W, H, c, pinAt = [0.55, 0.62]) {
  p.clip(X, Y, W, H, () => { const x = p.x; p.box(X, Y, W, H, '#e6e8e3'); x.strokeStyle = '#ffffff'; x.lineWidth = 9; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(X + W * i / 8 - 60, Y); x.lineTo(X + W * i / 8 + 60, Y + H); x.stroke(); } for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(X, Y + H * i / 6 + 24); x.lineTo(X + W, Y + H * i / 6 - 24); x.stroke(); } x.strokeStyle = '#a9c8de'; x.lineWidth = 44; x.beginPath(); x.moveTo(X + W * 0.28, Y - 20); x.bezierCurveTo(X + W * 0.4, Y + H * 0.4, X + W * 0.62, Y + H * 0.3, X + W + 20, Y + H * 0.5); x.stroke();
    const a = X + W * pinAt[0], b = Y + H * pinAt[1]; x.fillStyle = '#ff5b23'; x.beginPath(); x.arc(a, b - 34, 22, Math.PI * 0.85, Math.PI * 0.15); x.lineTo(a, b); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b - 34, 8.5, 0, 7); x.fill(); }, 4);
}

/* ================================================================ the phone */
export function phonePage(x, W, name, o = {}) {
  const b = BIZ[name], c = b.c, p = pen(x, W / 390), at = { top: 0 }; p.box(0, 0, 390, 2600, c.bg); const poster = b.layout === 'poster', side = b.layout === 'side'; let y = 0;
  p.box(0, 0, 390, 500, c.hero); if (side) { const g = x.createRadialGradient(200, 330, 20, 200, 330, 330); g.addColorStop(0, '#2b6a5c'); g.addColorStop(1, '#0f2f28'); p.box(0, 0, 390, 500, g); }
  logo(p, b, 22, 82, 19, c.heroFg, o.brand); p.box(342, 68, 26, 2.5, c.heroFg); p.box(342, 77, 26, 2.5, c.heroFg);
  b.head.forEach((l, i) => p.t(head(b, l), 21, 148 + i * 45, poster ? 53 : 46, c.heroFg, { ...HT(b), max: 350 })); p.pic(b.img, poster ? 85 : 15, 205, poster ? 220 : 360, 220); btn(p, o.booking ? b.cta : 'Call now', 22, 428, 346, 52, side || poster ? (side ? c.accent : c.accent) : c.accent, c.accentFg, 18); y = 500;
  p.t(b.itemsHead, 22, y + 46, 27, c.fg, HT(b)); b.items.forEach(([n, pr], i) => { p.box(22, y + 64 + i * 62, 346, 54, c.card, 3); p.line(22, y + 64 + i * 62, 346, 54, i === 2 ? c.fg : c.line, 3, i === 2 ? 2 : 1); p.t(n, 38, y + 97 + i * 62, 17, c.fg, { w: 700 }); p.t(pr, 352, y + 97 + i * 62, 17, c.fg, { w: 700, a: 'right' }); }); y += 340;
  if (o.interactive) { at.interactive = y; p.box(0, y, 390, 330, c.card); p.t('Price your job', 22, y + 60, 32, c.fg, HT(b)); [[b.est[0], b.est[1]], [b.est[2], b.est[3]]].forEach(([l, v], i) => { p.t(l, 22, y + 98 + i * 82, 15, c.soft, { w: 600 }); p.box(22, y + 108 + i * 82, 346, 46, c.bg, 3); p.t(v, 38, y + 138 + i * 82, 17, c.fg, { w: 700 }); }); p.t('Your estimate', 22, y + 300, 17, c.soft, { w: 600 }); p.t(b.est[4], 368, y + 304, 38, c.fg, { ...HT(b), a: 'right' }); y += 330; }
  if (o.gallery) { at.gallery = y; p.t('Recent work', 22, y + 60, 32, c.fg, HT(b)); shot(p, b, 0, 22, y + 82, 346, 210); shot(p, b, 1, 22, y + 302, 168, 150); shot(p, b, 2, 200, y + 302, 168, 150); y += 480; }
  p.box(0, y, 390, 160, c.fg); logo(p, b, 22, y + 58, 19, c.bg, o.brand); p.t('Kennewick, WA', 22, y + 90, 15, c.line); y += 160; return { height: y, at };
}
/* one-screen phone views: 390 x 812 */
export function phoneBooking(x, W, name, o = {}) {
  const b = BIZ[name], c = b.c, p = pen(x, W / 390); p.box(0, 0, 390, 860, c.bg); p.t('‹', 24, 88, 34, c.fg, { w: 400 }); p.t(b.cta, 195, 84, 19, c.fg, { w: 700, a: 'center' }); p.box(22, 106, 346, 4, c.line, 2); p.box(22, 106, 230, 4, c.fg, 2);
  p.t(b.items[2][0], 22, 154, 27, c.fg, HT(b)); p.t(b.items[2][1], 368, 154, 27, c.fg, { ...HT(b), a: 'right' }); p.t('Pick a day', 22, 200, 16, c.soft, { w: 700 }); [['Thu', 18], ['Fri', 19], ['Sat', 20], ['Mon', 22]].forEach(([d, n], i) => { const X = 22 + i * 88, on = i === 1; p.box(X, 214, 80, 84, on ? c.fg : c.card, 3); if (!on) p.line(X, 214, 80, 84, c.line, 3, 1); p.t(d, X + 40, 244, 15, on ? c.line : c.soft, { w: 600, a: 'center' }); p.t(String(n), X + 40, 279, 27, on ? c.card : c.fg, { w: 700, a: 'center' }); });
  p.t('Open times', 22, 344, 16, c.soft, { w: 700 }); ['8:00 am', '10:30 am', '1:00 pm', '3:30 pm', '5:00 pm', '6:30 pm'].forEach((h, i) => { const X = 22 + (i % 2) * 177, Y = 358 + Math.floor(i / 2) * 62, on = i === 1, off = i === 0 || i === 4; p.box(X, Y, 169, 52, on ? c.hero : c.card, 3); if (!on) p.line(X, Y, 169, 52, c.line, 3, 1); p.t(h, X + 84, Y + 33, 17, on ? c.heroFg : off ? c.line : c.fg, { w: 700, a: 'center' }); });
  p.box(22, 566, 346, 92, c.card, 3); p.line(22, 566, 346, 92, c.line, 3, 1); p.t('Friday at 10:30 am', 40, 604, 19, c.fg, { w: 700 }); p.t(`${b.items[2][0]} with ${b.name}`, 40, 634, 16, c.soft); btn(p, 'Confirm booking', 22, 676, 346, 58, c.fg, c.bg, 19); return { height: 812, at: {} };
}
export function phoneChat(x, W, name) {
  const b = BIZ[name], c = b.c, p = pen(x, W / 390); p.box(0, 0, 390, 860, c.bg); p.box(0, 0, 390, 118, c.fg); logo(p, b, 22, 92, 20, c.bg, true); p.t('Help', 368, 91, 17, c.line, { w: 600, a: 'right' });
  const msg = (lines, Y, me) => { const h = 26 + lines.length * 25, w = Math.max(...lines.map((l) => { x.font = `500 17.5px ${UI}`; return x.measureText(l).width; })) + 34, X = me ? 368 - w : 22; p.box(X, Y, w, h, me ? c.fg : c.card, 12); if (!me) p.line(X, Y, w, h, c.line, 12, 1); lines.forEach((l, i) => p.t(l, X + 17, Y + 30 + i * 25, 17.5, me ? c.bg : c.fg)); return Y + h + 14; };
  let y = msg(['Hi! Ask about prices, hours', 'or booking.'], 146); y = msg([b.q], y, true); y = msg(b.a, y); y = msg(['What does it cost?'], y, true); y = msg([`${b.items[2][0]} is ${b.items[2][1]}.`, 'Want me to open booking?'], y); btn(p, 'Yes, book it', 22, y + 4, 150, 46, c.fg, c.bg, 17); p.line(184, y + 4, 150, 46, c.fg, 3); p.t('All prices', 259, y + 33, 17, c.fg, { w: 700, a: 'center' }); p.box(22, 706, 346, 54, c.card, 27); p.line(22, 706, 346, 54, c.line, 27, 1); p.t('Ask a question', 44, 740, 17, c.soft); return { height: 812, at: {} };
}
/* a plain map search: how a local customer finds the shop */
export function phoneMap(x, W, name) {
  const b = BIZ[name], c = b.c, p = pen(x, W / 390); p.box(0, 0, 390, 860, '#fff'); map(p, 0, 0, 390, 420, c, [0.5, 0.7]); p.box(18, 60, 354, 52, '#fff', 26); p.t(`${b.label.toLowerCase()} near me`, 44, 93, 18, '#1d1e22', { w: 600 }); p.box(0, 392, 390, 470, '#fff', 18);
  p.t(`${b.name} ${b.tail}`, 22, 446, 27, '#1d1e22', { w: 700, max: 346 }); stars(p, 22, 470, 18, '#e8a33a'); p.t('Your Google reviews', 136, 476, 16, '#5a5c62', { w: 600 }); p.t(`${b.label} in Kennewick`, 22, 506, 17, '#5a5c62'); ['Call', 'Directions', 'Website'].forEach((s, i) => { p.box(22 + i * 118, 526, 110, 46, i === 2 ? '#17171a' : '#f0f0ee', 23); p.t(s, 77 + i * 118, 555, 16, i === 2 ? '#fff' : '#17171a', { w: 700, a: 'center' }); }); shot(p, b, 0, 22, 592, 168, 128); shot(p, b, 1, 200, 592, 168, 128); return { height: 812, at: {} };
}
/* pictures for the small props */
export const props = {
  chat(x, w, h) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9e8e4'; x.beginPath(); x.roundRect(w * 0.07, h * 0.14, w * 0.56, h * 0.26, 18); x.roundRect(w * 0.07, h * 0.66, w * 0.44, h * 0.2, 18); x.fill(); x.fillStyle = '#17171a'; x.beginPath(); x.roundRect(w * 0.45, h * 0.44, w * 0.48, h * 0.18, 18); x.fill(); },
  month(x, w, h) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#17171a'; x.fillRect(0, 0, w, h * 0.17); x.fillStyle = '#fff'; x.font = `700 ${h * 0.085}px ${UI}`; x.textAlign = 'center'; x.fillText('DECEMBER', w / 2, h * 0.115); const s = w / 7.6; for (let i = 0; i < 31; i++) { const X = w * 0.04 + (i % 7) * s, Y = h * 0.225 + Math.floor(i / 7) * h * 0.15; x.fillStyle = i === 18 ? '#ff5b23' : [5, 11, 24].includes(i) ? '#17171a' : '#eeede9'; x.fillRect(X, Y, s * 0.84, h * 0.125); } },
  cardFront(x, w, h) { x.fillStyle = '#17171a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6f3ec'; x.font = `800 ${h * 0.2}px "Inter Tight", sans-serif`; x.textAlign = 'left'; x.fillText('Your name', w * 0.08, h * 0.36); x.font = `600 ${h * 0.09}px ${UI}`; x.fillText('Your business, on a card', w * 0.08, h * 0.86); x.fillStyle = '#ff5b23'; x.fillRect(w * 0.8, h * 0.18, h * 0.2, h * 0.2); },
  cardBack(x, w, h) { x.fillStyle = '#ff5b23'; x.fillRect(0, 0, w, h); x.fillStyle = '#17171a'; x.fillRect(w * 0.42, h * 0.36, h * 0.28, h * 0.28); },
  old(x, w, h) { x.fillStyle = '#c9d4e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c2f8a'; x.fillRect(0, 0, w, h * 0.13); x.fillStyle = '#fff'; x.font = `700 ${h * 0.075}px "Times New Roman", serif`; x.textAlign = 'center'; x.fillText('Welcome To Our Web Site', w / 2, h * 0.09); x.fillStyle = '#fff'; x.fillRect(w * 0.03, h * 0.17, w * 0.2, h * 0.78); x.fillStyle = '#2230c8'; for (let i = 0; i < 7; i++) x.fillRect(w * 0.05, h * (0.22 + i * 0.09), w * (0.1 + (i % 3) * 0.02), h * 0.02); x.fillStyle = '#fffbe0'; x.fillRect(w * 0.26, h * 0.17, w * 0.7, h * 0.78); x.fillStyle = '#b01818'; x.font = `italic 700 ${h * 0.085}px "Times New Roman", serif`; x.fillText('Under Construction', w * 0.61, h * 0.3); x.fillStyle = '#444'; for (let i = 0; i < 9; i++) x.fillRect(w * 0.3, h * (0.37 + i * 0.045), w * (0.62 - (i % 4) * 0.06), h * 0.014); x.fillStyle = '#8b8b8b'; x.fillRect(w * 0.44, h * 0.8, w * 0.34, h * 0.09); },
};
