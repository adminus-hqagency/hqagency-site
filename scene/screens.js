/* What the 3D laptop and phone show: the website of Ridgeline Detail Co., a business we made up.
   Drawn on canvas so it stays sharp and loads fast. desktop() works in a 1440-unit wide page, the phone views in 390. */
const C = { bg: '#f5f3ee', fg: '#10231f', soft: '#50605b', hero: '#17443b', heroFg: '#ffffff', heroSoft: '#c9d9d4', cream: '#f1ede2', card: '#ffffff', line: '#d9d6cc' };
const UI = '"Familjen Grotesk", system-ui, sans-serif', HEAD = { w: 800, font: '"Inter Tight", system-ui, sans-serif', track: -0.03 };
const PACKS = [['Express wash', '$49', '45 minutes', ['Hand wash and dry', 'Wheels and tires']], ['Interior detail', '$149', '2 hours', ['Vacuum and steam', 'Seats and carpet']], ['Full detail', '$249', '4 hours', ['Inside and out', 'Clay and wax']], ['Ceramic coating', 'from $599', '1 day', ['Paint correction', '9H coating']]];

/* the car, drawn once at full size and once under a coat of road dust */
let clean = null, dusty = null;
export const ready = new Promise((done) => {
  const i = new Image(); i.onerror = done; i.src = new URL('./car.svg', import.meta.url).href;
  i.onload = () => { const mk = () => { const c = document.createElement('canvas'); c.width = 1840; c.height = 660; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 1840, 660); return [c, x]; }; [clean] = mk(); let x; [dusty, x] = mk(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(112, 92, 66, 0.62)'; x.fillRect(0, 0, 1840, 660); done(); };
});

function pen(x, k) {
  x.setTransform(k, 0, 0, k, 0, 0); x.textBaseline = 'alphabetic';
  const f = { x,
    box(X, Y, W, H, c, r = 0) { x.fillStyle = c; x.beginPath(); x.roundRect(X, Y, W, H, r); x.fill(); },
    line(X, Y, W, H, c, r = 0, t = 1.5) { x.strokeStyle = c; x.lineWidth = t; x.beginPath(); x.roundRect(X, Y, W, H, r); x.stroke(); },
    t(s, X, Y, size, c, { w = 500, font = UI, a = 'left', track = 0 } = {}) { x.font = `${w} ${size}px ${font}`; x.fillStyle = c; x.textAlign = a; if ('letterSpacing' in x) x.letterSpacing = track * size + 'px'; x.fillText(s, X, Y); const m = x.measureText(s).width; if ('letterSpacing' in x) x.letterSpacing = '0px'; return m; },
    btn(s, X, Y, W, H, bg, fg, size = 19) { f.box(X, Y, W, H, bg, 3); f.t(s, X + W / 2, Y + H / 2 + size * 0.35, size, fg, { w: 700, a: 'center' }); },
    tick(X, Y, s, c) { x.strokeStyle = c; x.lineWidth = s * 0.16; x.beginPath(); x.moveTo(X, Y - s * 0.32); x.lineTo(X + s * 0.32, Y); x.lineTo(X + s * 0.9, Y - s * 0.68); x.stroke(); },
    car(X, Y, W, img = clean) { if (img) x.drawImage(img, X, Y, W, W * 660 / 1840); },
    logo(X, Y, s, c) { x.save(); x.translate(X, Y - s * 0.86); x.fillStyle = c; x.beginPath(); x.moveTo(s * 0.5, 0); x.bezierCurveTo(s * 0.5, 0, s * 0.02, s * 0.5, s * 0.06, s * 0.72); x.arc(s * 0.5, s * 0.66, s * 0.44, Math.PI * 0.95, 0.05 * Math.PI, true); x.bezierCurveTo(s * 0.98, s * 0.5, s * 0.5, 0, s * 0.5, 0); x.fill(); x.restore(); f.t('Ridgeline', X + s * 1.36, Y, s * 1.12, c, HEAD); },
    glow(X, Y, W, H, cx, cy, r) { const g = x.createRadialGradient(cx, cy, r * 0.05, cx, cy, r); g.addColorStop(0, '#2f7263'); g.addColorStop(1, '#0f2f28'); f.box(X, Y, W, H, g); },
    split(X, Y, W, at) { f.car(X, Y, W, dusty); const cut = X + W * at, H = W * 660 / 1840; x.save(); x.beginPath(); x.rect(cut, Y - 60, W, H + 120); x.clip(); f.car(X, Y, W); x.restore(); return cut; },
  };
  return f;
}

/* ---------- the laptop ---------- */
export function desktop(x, W) {
  const p = pen(x, W / 1440), at = {}; p.box(0, 0, 1440, 3200, C.bg);
  p.box(0, 0, 1440, 42, C.fg); p.t('Kennewick, Richland, Pasco and West Richland', 64, 27, 16, C.heroSoft); p.t('Monday to Saturday, 8 to 6', 1376, 27, 16, C.heroSoft, { a: 'right' });
  p.logo(64, 96, 29, C.fg); let lx = 1140; for (const l of ['Contact', 'Service area', 'Gallery', 'Packages']) { x.font = `600 18px ${UI}`; lx -= x.measureText(l).width; p.t(l, lx, 92, 18, C.fg, { w: 600 }); lx -= 36; } p.btn('Book a detail', 1184, 62, 192, 48, C.hero, '#fff', 18);
  let y = 130; p.glow(0, y, 1440, 560, 1010, y + 290, 800);
  p.t('Mobile detailing in the Tri-Cities', 64, y + 98, 21, C.heroSoft, { w: 600 }); p.t('Showroom shine,', 59, y + 186, 86, '#fff', HEAD); p.t('in your driveway.', 59, y + 270, 86, '#fff', HEAD);
  p.t('Hand wash, interior deep clean and ceramic', 64, y + 326, 22, C.heroSoft); p.t('coating at your home or work.', 64, y + 357, 22, C.heroSoft); p.btn('Book a detail', 64, y + 396, 200, 60, C.cream, C.fg, 20); p.line(280, y + 396, 196, 60, 'rgba(255,255,255,.55)', 3); p.t('See packages', 378, y + 433, 20, '#fff', { w: 700, a: 'center' });
  p.car(700, y + 118, 720); [['We bring water and power', 64], ['Fully insured', 352], ['Pay when it’s done', 530]].forEach(([s, X]) => { p.tick(X, y + 517, 17, C.heroSoft); p.t(s, X + 26, y + 518, 18, C.heroSoft, { w: 600 }); });
  y += 560; at.packs = y; p.t('Detail packages', 60, y + 78, 46, C.fg, HEAD); p.t('Every price is for a sedan. SUVs and trucks add $30.', 1376, y + 76, 19, C.soft, { a: 'right' });
  PACKS.forEach(([n, pr, time, has], i) => { const X = 64 + i * 334, on = i === 2; p.box(X, y + 112, 310, 316, on ? C.fg : C.card, 3); if (!on) p.line(X, y + 112, 310, 316, C.line, 3); const a = on ? '#fff' : C.fg, b = on ? C.heroSoft : C.soft; p.t(n, X + 26, y + 160, 23, a, { w: 700 }); if (on) p.t('Most booked', X + 284, y + 159, 16, C.heroSoft, { w: 600, a: 'right' }); p.t(pr, X + 25, y + 222, 44, a, HEAD); p.t(time, X + 26, y + 256, 18, b); has.forEach((h, j) => { p.tick(X + 26, y + 302 + j * 32, 15, b); p.t(h, X + 50, y + 303 + j * 32, 18, b); }); p.t('Book this', X + 26, y + 398, 18, a, { w: 700 }); });
  y += 490; at.shine = y; p.box(0, y, 1440, 560, '#dfe3dc'); p.t('Before and after', 60, y + 88, 46, C.fg, HEAD); p.t('One full detail, four hours, same car.', 64, y + 128, 21, C.soft); const cut = p.split(330, y + 150, 1010, 0.47); p.box(cut - 2, y + 150, 4, 370, '#fff'); p.box(cut - 25, y + 316, 50, 50, '#fff', 25); p.t('‹ ›', cut, y + 350, 27, C.fg, { w: 700, a: 'center' });
  y += 560; at.booking = y; p.box(0, y, 1440, 730, C.hero); p.t('Pick a time', 60, y + 164, 66, '#fff', HEAD); p.t('Choose a day and an open time.', 64, y + 216, 22, C.heroSoft); p.t('You get a confirmation by email,', 64, y + 248, 22, C.heroSoft); p.t('and we get the address.', 64, y + 280, 22, C.heroSoft);
  const X = 560, Y = y + 134; p.box(X, Y, 816, 462, C.card, 4); p.t('December', X + 34, Y + 58, 27, C.fg, { w: 700 }); 'SMTWTFS'.split('').forEach((d, i) => p.t(d, X + 62 + i * 60, Y + 104, 16, C.soft, { w: 700, a: 'center' }));
  for (let i = 0; i < 31; i++) { const q = i + 2, cx = X + 62 + (q % 7) * 60, cy = Y + 146 + Math.floor(q / 7) * 62, on = i === 17, off = i < 7 || q % 7 === 0; if (on) p.box(cx - 25, cy - 33, 50, 50, C.fg, 3); p.t(String(i + 1), cx, cy, 20, on ? '#fff' : off ? '#b5b8b0' : C.fg, { w: 600, a: 'center' }); }
  ['8:00 am', '10:30 am', '1:00 pm', '3:30 pm'].forEach((h, i) => { const on = i === 1, off = i === 0, ty = Y + 78 + i * 66; p.box(X + 520, ty, 262, 54, on ? C.hero : C.card, 3); if (!on) p.line(X + 520, ty, 262, 54, C.line, 3); p.t(h, X + 651, ty + 34, 19, on ? '#fff' : off ? '#b5b8b0' : C.fg, { w: 700, a: 'center' }); }); p.btn('Book Friday at 10:30', X + 520, Y + 364, 262, 60, C.fg, '#fff', 19);
  y += 730; p.box(0, y, 1440, 170, C.fg); p.logo(64, y + 82, 28, C.bg); p.t('Mobile detailing, Kennewick, WA', 64, y + 122, 18, C.heroSoft); ['Call', 'Email', 'Directions'].forEach((s, i) => p.t(s, 1130 + i * 80, y + 82, 19, C.bg, { w: 700 })); return { height: y + 170, at };
}

/* ---------- the phone ---------- */
const status = (p, c) => { p.t('9:41', 58, 36, 16.5, c, { w: 700, a: 'center' }); p.box(318, 24, 25, 12.5, c, 3.5); };
export function phonePage(x, W) {
  const p = pen(x, W / 390); p.box(0, 0, 390, 2100, C.bg); p.glow(0, 0, 390, 560, 200, 350, 360); status(p, '#fff');
  p.logo(22, 90, 21, '#fff'); p.box(342, 74, 26, 2.5, '#fff'); p.box(342, 83, 26, 2.5, '#fff'); p.t('Showroom shine,', 20, 158, 46, '#fff', HEAD); p.t('in your driveway.', 20, 204, 46, '#fff', HEAD); p.t('Mobile detailing in the Tri-Cities', 22, 240, 17.5, C.heroSoft); p.car(-4, 262, 398); p.btn('Book a detail', 22, 430, 346, 54, C.cream, C.fg, 18.5); p.line(22, 494, 346, 48, 'rgba(255,255,255,.5)', 3, 1.2); p.t('Call us', 195, 524, 17.5, '#fff', { w: 700, a: 'center' });
  let y = 560; p.t('Detail packages', 21, y + 50, 31, C.fg, HEAD); PACKS.forEach(([n, pr, time], i) => { const on = i === 2, Y = y + 70 + i * 84; p.box(22, Y, 346, 74, on ? C.fg : C.card, 3); if (!on) p.line(22, Y, 346, 74, C.line, 3, 1); p.t(n, 40, Y + 33, 18.5, on ? '#fff' : C.fg, { w: 700 }); p.t(on ? time + ', most booked' : time, 40, Y + 56, 15.5, on ? C.heroSoft : C.soft); p.t(pr, 352, Y + 45, 23, on ? '#fff' : C.fg, { ...HEAD, a: 'right' }); });
  y += 432; p.box(0, y, 390, 330, '#dfe3dc'); p.t('Before and after', 21, y + 54, 31, C.fg, HEAD); p.t('One full detail, same car.', 22, y + 82, 17, C.soft); const cut = p.split(-60, y + 112, 510, 0.5); p.box(cut - 1.5, y + 112, 3, 184, '#fff'); p.box(cut - 17, y + 182, 34, 34, '#fff', 17); p.t('‹ ›', cut, y + 205, 19, C.fg, { w: 700, a: 'center' });
  y += 330; p.t('Where we go', 21, y + 54, 31, C.fg, HEAD); ['Kennewick', 'Richland', 'Pasco', 'West Richland'].forEach((s, i) => { const X = 22 + (i % 2) * 177, Y = y + 74 + Math.floor(i / 2) * 58; p.box(X, Y, 169, 50, C.card, 3); p.line(X, Y, 169, 50, C.line, 3, 1); p.t(s, X + 16, Y + 31, 17, C.fg, { w: 700 }); }); y += 214; p.box(0, y, 390, 150, C.fg); p.logo(22, y + 58, 20, C.bg); p.t('Mobile detailing, Kennewick, WA', 22, y + 90, 15.5, C.heroSoft); return { height: y + 150 };
}
/* step 0: nothing picked, 1: a day, 2: a time, 3: booked */
export function phoneBooking(x, W, step = 2) {
  const p = pen(x, W / 390); p.box(0, 0, 390, 812, C.bg); status(p, C.fg);
  if (step > 2) { p.box(155, 190, 80, 80, C.hero, 40); p.x.lineCap = 'square'; p.tick(176, 247, 42, '#fff'); p.t('You’re booked', 195, 326, 37, C.fg, { ...HEAD, a: 'center' }); p.t('Friday, December 18 at 10:30 am', 195, 362, 18, C.soft, { a: 'center' }); p.box(22, 402, 346, 150, C.card, 3); p.line(22, 402, 346, 150, C.line, 3, 1); [['Full detail, sedan', '$249'], ['Time needed', '4 hours'], ['Pay', 'When it’s done']].forEach(([a, b], i) => { p.t(a, 40, 440 + i * 42, 17, C.soft); p.t(b, 350, 440 + i * 42, 17, C.fg, { w: 700, a: 'right' }); }); p.btn('Add to calendar', 22, 574, 346, 56, C.fg, C.bg, 18.5); p.t('We sent the details to your email.', 195, 668, 16.5, C.soft, { a: 'center' }); return; }
  p.t('‹', 24, 92, 34, C.fg, { w: 400 }); p.t('Book a detail', 195, 88, 19, C.fg, { w: 700, a: 'center' }); p.box(22, 108, 346, 4, C.line, 2); p.box(22, 108, [120, 210, 300][step], 4, C.hero, 2);
  p.t('Full detail', 21, 162, 30, C.fg, HEAD); p.t('$249', 368, 162, 30, C.fg, { ...HEAD, a: 'right' }); p.t('Pick a day', 22, 210, 17, C.soft, { w: 600 });
  [['Thu', 17], ['Fri', 18], ['Sat', 19], ['Mon', 21]].forEach(([d, n], i) => { const X = 22 + i * 88, on = i === 1 && step > 0; p.box(X, 224, 82, 86, on ? C.fg : C.card, 3); if (!on) p.line(X, 224, 82, 86, C.line, 3, 1); p.t(d, X + 41, 255, 15.5, on ? C.heroSoft : C.soft, { w: 600, a: 'center' }); p.t(String(n), X + 41, 291, 28, on ? '#fff' : C.fg, { w: 700, a: 'center' }); });
  p.t('Open times', 22, 356, 17, C.soft, { w: 600 }); ['8:00 am', '10:30 am', '1:00 pm', '3:30 pm'].forEach((h, i) => { const X = 22 + (i % 2) * 177, Y = 370 + Math.floor(i / 2) * 64, on = i === 1 && step > 1, off = i === 0 || !step; p.box(X, Y, 169, 54, on ? C.hero : C.card, 3); if (!on) p.line(X, Y, 169, 54, C.line, 3, 1); p.t(h, X + 84, Y + 34, 18, on ? '#fff' : off ? '#b5b8b0' : C.fg, { w: 700, a: 'center' }); });
  p.box(22, 524, 346, 96, C.card, 3); p.line(22, 524, 346, 96, C.line, 3, 1); p.t(step > 1 ? 'Friday at 10:30 am' : step ? 'Friday, December 18' : 'Your booking', 40, 564, 20, C.fg, { w: 700 }); p.t(step > 1 ? 'We come to you, 4 hours' : step ? 'Now pick a time' : 'Pick a day and a time', 40, 594, 16.5, C.soft); p.btn('Confirm booking', 22, 640, 346, 58, step > 1 ? C.fg : '#a9b0ab', '#fff', 19);
}
/* n: how many messages are on screen, 1 to 5 */
export function phoneChat(x, W, n = 5) {
  const p = pen(x, W / 390); p.box(0, 0, 390, 812, C.bg); p.box(0, 0, 390, 124, C.fg); status(p, '#fff'); p.logo(22, 96, 21, C.bg); p.t('AI help', 368, 95, 17, C.heroSoft, { w: 600, a: 'right' });
  const all = [[0, 'Hi! Ask me about prices,', 'times or booking.'], [1, 'Do you come to Pasco?'], [0, 'Yes. We detail at homes and', 'workplaces in Pasco,', 'Kennewick and Richland.'], [1, 'How much for a full detail?'], [0, '$249 for a sedan. It takes', 'about 4 hours. Want to book?']]; let y = 150;
  all.slice(0, n).forEach(([me, ...l]) => { x.font = `500 18px ${UI}`; const h = 28 + l.length * 25, w = Math.max(...l.map((s) => x.measureText(s).width)) + 36, X = me ? 368 - w : 22; p.box(X, y, w, h, me ? C.hero : C.card, 12); if (!me) p.line(X, y, w, h, C.line, 12, 1); l.forEach((s, i) => p.t(s, X + 18, y + 32 + i * 25, 18, me ? '#fff' : C.fg)); y += h + 14; });
  if (n > 4) { p.btn('Yes, book it', 22, y + 2, 150, 48, C.fg, C.bg, 17.5); p.line(184, y + 2, 150, 48, C.fg, 3); p.t('All prices', 259, y + 33, 17.5, C.fg, { w: 700, a: 'center' }); }
  p.box(22, 712, 346, 54, C.card, 27); p.line(22, 712, 346, 54, C.line, 27, 1); p.t('Ask a question', 44, 745, 17.5, C.soft);
}
