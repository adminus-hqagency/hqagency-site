/* Storefront walkthrough (home hero). The page works without this: the still image and the list of stops are in
   the HTML. With script and motion allowed, the section is held on screen and scrolling moves a camera from the
   whole storefront to each window, the phones, the door (AI help bot) and the price sign. Buttons and the dots
   do the same, so nothing needs dragging, and the browser keeps control of scrolling. */
(function () {
  const root = document.querySelector("[data-walk]");
  if (!root || !window.requestAnimationFrame) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (calm.matches) return;

  const IMG = { w: 2000, h: 1310 };
  const $ = (q) => root.querySelector(q);
  const list = $(".walk__stops");
  const stage = $(".walk__stage"), slot = $(".walk__slot"), world = $(".walk__world"), tilt = $(".walk__tilt");
  const view = $(".walk__view"), intro = $(".walk__intro"), rail = $(".walk__rail"), dotsEl = $(".walk__dots");
  const items = [...root.querySelectorAll(".walk__stops > li")];
  const screens = [...root.querySelectorAll(".walk__screen")], glass = $(".walk__glass");
  const toRect = (v) => { const [x, y, w, h] = v.split(",").map(Number); return { x, y, w, h }; };
  const rects = [{ x: 0, y: 0, w: IMG.w, h: IMG.h }, ...items.map((li) => toRect(li.dataset.rect))];
  const narrowRects = [rects[0], ...items.map((li) => toRect(li.dataset.rectNarrow || li.dataset.rect))]; // tighter framing for short free areas
  const N = rects.length;
  let seg = 1, top = 0, cams = [], vw = 0, vh = 0, active = -1, ticking = false;

  root.classList.add("is-live");
  view.setAttribute("aria-hidden", "true"); // the list of stops is the accessible version

  // Dots: one button per stop
  dotsEl.innerHTML = rects.map((_, i) => `<button class="walk__dot" type="button" data-go="${i}" aria-label="${i === 0 ? "Storefront" : esc(items[i - 1].querySelector(".walk__title").textContent)}"></button>`).join("");
  function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  const dots = [...dotsEl.children];

  // Camera for a stop: which image point sits on which screen point, at what scale.
  // t = the free part of the screen (not under the caption): the stop is centered in it, and later the
  // picture is kept covering it, so the stop never slides under the caption.
  function camFor(r, t) {
    const s = Math.min(t.w / r.w, t.h / r.h);
    return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, s, fx: t.x + t.w / 2, fy: t.y + t.h / 2, F: t };
  }
  const leftSide = (k) => k > 0 && rects[k].x + rects[k].w / 2 > IMG.w * 0.62; // door and sign: caption goes left
  function measure() {
    world.style.transform = "none";
    const sr = stage.getBoundingClientRect();
    vw = sr.width; vh = sr.height;
    const so = slot.getBoundingClientRect();
    const wide = vw > 900;
    const cw = Math.min(380, vw * 0.34), gap = 40;
    const edge = Math.max(16, (vw - 1320) / 2 + 16);
    const pad = (r, k) => ({ x: r.x - r.w * k, y: r.y - r.h * k, w: r.w * (1 + 2 * k), h: r.h * (1 + 2 * k) });
    cams = rects.map((r, i) => {
      if (i === 0) return camFor(r, { x: so.left - sr.left, y: so.top - sr.top, w: so.width, h: so.height });
      let F;
      if (wide) {
        F = leftSide(i)
          ? { x: edge + cw + gap, y: 20, w: vw - (edge + cw + gap) - 20, h: vh - 100 }
          : { x: 20, y: 20, w: vw - (edge + cw + gap) - 20, h: vh - 100 };
      } else {
        const li = items[i - 1];
        const cardTop = li.getBoundingClientRect().top - sr.top; // the caption's top edge when shown
        F = { x: 12, y: 12, w: vw - 24, h: Math.max(140, cardTop - 24) };
      }
      const tall = rects[i].h / rects[i].w > 1.2 && F.h < vh * 0.62; // a tall stop in a short space: frame its key part
      return camFor(pad(tall ? narrowRects[i] : r, 0.06), F);
    });
    seg = Math.max(320, window.innerHeight * 0.6);
    root.style.setProperty("--walk-h", `${vh + (N - 1) * seg + 1}px`);
    top = root.getBoundingClientRect().top + window.scrollY;
    render();
  }

  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const header = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72;
  function progress() { return Math.min(N - 1, Math.max(0, (window.scrollY + header() - top) / seg)); }

  function render() {
    ticking = false;
    const p = progress(), i = Math.min(N - 2, Math.floor(p)), f = p - i;
    const e = ease((f - 0.25) / 0.6);
    const A = cams[i], B = cams[i + 1];
    const s = Math.exp(Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * e);
    const cx = A.cx + (B.cx - A.cx) * e, cy = A.cy + (B.cy - A.cy) * e;
    const fx = A.fx + (B.fx - A.fx) * e, fy = A.fy + (B.fy - A.fy) * e;
    // Keep the picture covering the free area (no black past its edges there), without moving the stop out of it.
    const lerp = (a, b) => a + (b - a) * e;
    const F = { x: lerp(A.F.x, B.F.x), y: lerp(A.F.y, B.F.y), w: lerp(A.F.w, B.F.w), h: lerp(A.F.h, B.F.h) };
    const clamp = (t, size, lo, room) => (size >= room ? Math.min(lo, Math.max(lo + room - size, t)) : t);
    const tx = clamp(fx - cx * s, IMG.w * s, F.x, F.w), ty = clamp(fy - cy * s, IMG.h * s, F.y, F.h);
    world.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    // A little turn of the head while walking between stops: the 3D part.
    const move = Math.sin(Math.PI * e);
    const dir = Math.sign(B.cx - A.cx) || 0, ydir = Math.sign(B.cy - A.cy) || 0;
    tilt.style.transformOrigin = `${fx}px ${fy}px`;
    tilt.style.transform = move > 0.001 ? `rotateY(${(-dir * 7 * move).toFixed(2)}deg) rotateX(${(ydir * 3 * move).toFixed(2)}deg) translateZ(${(-60 * move).toFixed(1)}px)` : "none";
    view.style.setProperty("--fx", `${(fx / vw) * 100}%`);
    view.style.setProperty("--fy", `${(fy / vh) * 100}%`);
    view.style.setProperty("--vig", Math.min(0.75, Math.max(0, (p - 0.2) * 0.9)).toFixed(3));
    view.style.setProperty("--sheen", `${100 - Math.min(100, p * 22)}%`);
    // Intro text steps back as the camera walks in.
    const out = ease(p / 0.7);
    intro.style.opacity = (1 - out).toFixed(3);
    intro.style.transform = `translate3d(${(-40 * out).toFixed(1)}px, 0, 0)`;
    intro.style.visibility = out >= 1 ? "hidden" : "visible";
    rail.style.setProperty("--rail", Math.min(1, p * 2).toFixed(2));
    if (p < 0.2) rail.setAttribute("data-hidden", ""); else rail.removeAttribute("data-hidden");
    const now = Math.round(p - 0.05 > i + 0.55 ? i + 1 : i + (f > 0.55 ? 1 : 0));
    if (now !== active) setActive(Math.min(N - 1, now));
  }
  function setActive(k) {
    active = k;
    items.forEach((li, j) => li.classList.toggle("is-on", j === k - 1));
    list.classList.toggle("is-left", leftSide(k));
    dots.forEach((d, j) => (j === k ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
    screens.forEach((im) => im.classList.toggle("is-on", +im.dataset.stop === k));
    glass.classList.toggle("is-on", k === 5);
  }
  function go(k, smooth = true) {
    k = Math.max(0, Math.min(N - 1, k));
    window.scrollTo({ top: top - header() + k * seg + 2, behavior: smooth ? "smooth" : "auto" });
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };

  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go],[data-step]");
    if (!b || !root.contains(b)) return;
    if (b.dataset.go !== undefined) go(+b.dataset.go);
    else go((active < 0 ? 0 : active) + +b.dataset.step);
  });
  // Keyboard users tabbing into a stop's links are taken to that stop.
  items.forEach((li, j) => li.addEventListener("focusin", () => { if (active !== j + 1) go(j + 1, false); }));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(measure));
  calm.addEventListener?.("change", () => location.reload());
  if (document.readyState === "complete") measure(); else window.addEventListener("load", measure);
  measure();
})();
