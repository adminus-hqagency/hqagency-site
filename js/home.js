/* HQ Agency: home page (index.html).
   A 3D laptop and phone move through five steps as the page scrolls. The browser keeps the scroll; nothing is
   hijacked. The buttons under them jump to a step. Reduced motion: the devices stand still and the buttons change
   the step. No WebGL or data saver: still pictures. Prices come from js/config.js and js/package-pricing.js. */
(() => {
  "use strict";
  const site = window.SITE, P = window.HQPackage, root = document.documentElement, cfg = P.HQ_PACKAGE_PRICING;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const lite = !window.WebGL2RenderingContext || (navigator.connection && navigator.connection.saveData), scrolls = root.classList.contains("tour-on"), N = 5;

  /* prices in the words */
  const price = (key) => { const p = P.priceOf(key, cfg, site.pricing), now = P.addOnSale(p.setup); return `${now !== p.setup ? `<s><span class="visually-hidden">Regular price </span>${P.money(p.setup)}</s> ` : ""}${P.money(now)}${p.monthly ? ` + ${P.money(p.monthly)} a month` : ""}`; };
  const LINES = { booking: ["booking:widget", "to put your booking calendar on your site"], bot: ["aiBot", "added to a package, or included in Pro + AI"] };
  $$("[data-step-price]").forEach((el) => { const [key, words] = LINES[el.dataset.stepPrice]; el.innerHTML = `${price(key)}<small>${words}</small>`; });

  /* steps */
  const tour = $("[data-tour]"), pin = $("[data-tour-pin]"), scene = $("[data-scene]"), tabs = $$("[data-go]"), steps = $$("[data-step]"), stills = $$("[data-still]");
  let step = 0, devices = null;
  // The other pictures load only where the 3D isn't drawing.
  const need = (el) => { if (scene.classList.contains("is-live")) return; const so = $("source", el), im = $("img", el); if (so.dataset.srcset) { so.srcset = so.dataset.srcset; delete so.dataset.srcset; } if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } };
  const setStep = (n) => {
    if (n === step) return; step = n; need(stills[n]);
    [steps, stills].forEach((set) => set.forEach((el, i) => el.classList.toggle("is-on", i === n))); tabs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    const t = tabs[n], bar = t.parentElement; if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - bar.offsetLeft - 20, behavior: scrolls ? "smooth" : "auto" });
  };
  const travel = () => ({ top: tour.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) || 72), len: tour.offsetHeight - pin.offsetHeight });
  const moves = () => scrolls && travel().len > 200; // a very short screen gets the buttons only
  const progress = () => { if (!moves()) return step ? (step + 0.6) / N : 0; const { top, len } = travel(); return Math.min(0.9999, Math.max(0, (scrollY - top) / len)); };
  progress.fixed = !scrolls;
  if (scrolls) { const on = () => { if (moves()) setStep(Math.floor(progress() * N)); }; addEventListener("scroll", on, { passive: true }); addEventListener("resize", on, { passive: true }); on(); }
  tabs.forEach((b, i) => b.addEventListener("click", () => { if (moves()) { const { top, len } = travel(); scrollTo({ top: i ? top + len * (i + 0.6) / N : Math.min(scrollY, top), behavior: "smooth" }); } else { setStep(i); devices?.go(); } }));

  /* the 3D starts after the page itself is ready */
  if (lite) return;
  const wide = matchMedia("(min-width: 1000px)");
  const start = async () => {
    try {
      const f = document.fonts; if (f) await Promise.race([Promise.all(["800 20px 'Inter Tight'", "500 20px 'Familjen Grotesk'", "600 20px 'Familjen Grotesk'", "700 20px 'Familjen Grotesk'"].map((x) => f.load(x))), new Promise((r) => setTimeout(r, 2500))]);
      const m = await import("../scene/devices.js?v=20261223a");
      devices = await m.start({ host: scene, progress, wide: () => wide.matches, onfail: () => need(stills[step]) });
    } catch (e) { console.warn("The 3D didn't start; the pictures stay.", e); need(stills[step]); }
  };
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
