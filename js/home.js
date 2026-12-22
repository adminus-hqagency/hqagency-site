/* HQ Agency: home page (index.html).
   1. Main street: the 3D street (scene/) follows the page scroll through four stops; the browser keeps the
      scroll, nothing is hijacked. Tabs jump to a stop, + buttons open a short card about that part.
      Reduced motion: the same street, standing still, changed by the tabs. No WebGL or data saver: pictures.
   2. Build it here: choices change the example site on the 3D laptop and phone, with the running price from
      js/package-pricing.js. "Get this quoted" hands the choices to build-your-package.html. */
(() => {
  "use strict";
  const site = window.SITE, P = window.HQPackage, root = document.documentElement;
  const cfg = P.HQ_PACKAGE_PRICING, money = P.money, range = P.range, tiers = site.pricing.tiers;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = !window.WebGL2RenderingContext || (navigator.connection && navigator.connection.saveData);
  const scrolls = root.classList.contains("tour-on");

  /* ---------- prices in words, always from the config ---------- */
  const was = (n) => `<s><span class="visually-hidden">Regular price </span>${money(n)}</s> `;
  const setup = (n) => { const now = P.addOnSale(n); return (now !== n ? was(n) : "") + money(now); };
  const price = (key) => {
    const p = P.priceOf(key, cfg, site.pricing);
    if (!p) return "Priced in your quote";
    const m = p.monthly ? ` + ${money(p.monthly)}/mo` : "";
    return p.setupRange ? `${range(P.addOnSale(p.setupRange[0]), P.addOnSale(p.setupRange[1]))}${m}` : setup(p.setup) + m;
  };

  /* ================= 1. Main street ================= */
  const SPOTS = {
    website: ["The website", "This shop window is a website: cakes, prices and an order button before anyone scrolls.", () => { const x = site.sale(tiers[0].build); return `${x.on ? was(x.was) : ""}${money(x.now)} to build<small>Launch package, then ${money(tiers[0].monthly)} a month</small>`; }, ["Start with Launch", "build-your-package.html?start=1&tier=launch"]],
    brand: ["Brand kit", "Logo cleanup, icons and a share image, so the sign over the door and the site match.", () => `${price("basicBrandKit")}<small>Included in Growth and Pro + AI</small>`, ["Compare packages", "pricing.html"]],
    maps: ["Local search", "We set up your Google Business Profile, so people nearby can find you in search and on Maps.", () => `${price("localSeo")}<small>Included in Growth and Pro + AI</small>`, ["Web design in the Tri-Cities", "web-design-tri-cities.html"]],
    pages: ["Pages", "Launch has up to 3 pages, Growth up to 6 and Pro + AI up to 10. Give each service its own.", () => `${price("extraPages")} for each extra page`, ["Compare packages", "pricing.html"]],
    booking: ["Booking calendar", "Your booking provider's calendar, shown on your own site. Customers pick from your open times.", () => `${price("booking:widget")} on any package`, ["Price booking options", "build-your-package.html?start=1"]],
    estimator: ["Price estimator", "Customers answer two or three questions and see a number before they call.", () => `${price("interactive")}, estimated<small>One is included in Pro + AI</small>`, ["Try the builder", "#builder"]],
    ideal: ["Ideal Lawncare", "This is the real booking page. Open the preview and click around it.", null, ["Preview the site", "ideal-lawncare.html"]],
    lawnprice: ["Price by lawn size", "Customers enter their lawn size and see a price, then pick a time.", null, ["Preview the site", "ideal-lawncare.html"]],
    cities: ["City pages", "Each city Ideal Lawncare serves has its own page, for people searching nearby.", null, ["Preview the site", "ideal-lawncare.html"]],
    pyn: ["Pyn Visuals", "This is the real home page. Open the preview and click around it.", null, ["Preview the site", "pyn-visuals.html"]],
    gallery: ["Photo gallery", "Pyn Visuals visitors filter the work by sport, business or video.", () => `${price("gallery")} on Launch<small>Included in Growth and Pro + AI</small>`, ["Preview the site", "pyn-visuals.html"]],
  };
  const tour = $("[data-tour]"), pin = $("[data-tour-pin]"), scene = $('[data-scene="street"]'), spotsEl = $("[data-spots]"), card = $("[data-spot-card]");
  const tabs = $$("[data-go]"), stops = $$("[data-stop]"), stills = $$("[data-still]"), pauseBtn = $("[data-tour-pause]");
  let engine = null, street = null, stage = null, stop = 0, open = null, dots = {};

  // Pictures for stops 2 to 4 load only where the 3D isn't drawing.
  const need = (el) => { if (scene.classList.contains("is-live")) return; const so = $("source", el), im = $("img", el); if (so.dataset.srcset) { so.srcset = so.dataset.srcset; delete so.dataset.srcset; } if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } };
  const setStop = (n) => {
    if (n === stop) return; stop = n; closeCard(); need(stills[n]);
    stops.forEach((el, i) => el.classList.toggle("is-on", i === n)); stills.forEach((el, i) => el.classList.toggle("is-on", i === n));
    tabs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    const t = tabs[n], bar = t.parentElement; if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - bar.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
  };
  const headerH = () => parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) || 72;
  const travel = () => { const top = tour.getBoundingClientRect().top + scrollY - headerH(); return { top, len: Math.max(1, tour.offsetHeight - pin.offsetHeight) }; };
  const progress = () => { const { top, len } = travel(); return Math.min(0.9999, Math.max(0, (scrollY - top) / len)); };
  if (scrolls) { const on = () => setStop(Math.floor(progress() * 4)); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on, { passive: true }); on(); }
  tabs.forEach((b, i) => b.addEventListener("click", () => {
    if (scrolls) { const { top, len } = travel(); scrollTo({ top: i ? top + len * (i + 0.5) / 4 : Math.min(scrollY, top), behavior: "smooth" }); return; }
    setStop(i); if (street) { street.at = i; engine.nudge(street, 0.3); }
  }));

  function closeCard(back) { if (!open) return; const k = open; open = null; card.hidden = true; dots[k]?.setAttribute("aria-expanded", "false"); stage?.focus(null); if (!scrolls && street) engine.nudge(street, 0.3); if (back) dots[k]?.focus({ preventScroll: true }); }
  function openCard(k) {
    if (open === k) return closeCard(true); closeCard(); open = k; const [name, text, cost, link] = SPOTS[k];
    card.innerHTML = `<button class="spot-card__close" type="button" aria-label="Close">&times;</button><h3>${name}</h3><p>${text}</p>${cost ? `<p class="spot-card__price">${cost()}</p>` : ""}<p><a class="link" href="${link[1]}">${link[0]}</a></p>`;
    card.hidden = false; dots[k].setAttribute("aria-expanded", "true"); stage.focus(k); if (!scrolls) engine.nudge(street, 0.3); card.focus({ preventScroll: true });
  }
  card.addEventListener("click", (e) => { if (e.target.closest(".spot-card__close")) closeCard(true); else if (e.target.closest('a[href^="#"]')) closeCard(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) closeCard(true); });
  const addDots = (st) => {
    stage = st;
    spotsEl.replaceChildren(...st.list.flatMap((l) => l.items).map(({ key }) => { const b = document.createElement("button"); b.type = "button"; b.className = "spot"; b.setAttribute("aria-expanded", "false"); b.innerHTML = `<span class="spot__name">${SPOTS[key][0]}</span>`; b.addEventListener("click", () => openCard(key)); dots[key] = b; return b; }));
  };
  const placeDots = (st) => { // each button follows its part of the model
    const w = scene.clientWidth, h = scene.clientHeight, show = st.out.near < 0.05 && st.out.stop === stop, seen = {};
    for (const s of st.out.spots) { const b = dots[s.key], on = show && s.on && (!open || open === s.key); seen[s.key] = 1; b.classList.toggle("is-on", on); if (on) b.style.transform = `translate(${Math.round(s.x * w)}px, ${Math.round(s.y * h)}px)`; }
    for (const k in dots) if (!seen[k]) dots[k].classList.remove("is-on");
  };

  /* ================= 2. Build it here ================= */
  const make = $("[data-make]"), makeScene = $('[data-scene="builder"]');
  const BIZ = [["detail", "Auto detailing"], ["barber", "Barber shop"], ["bakery", "Bakery"], ["build", "Home repair"]];
  // id, words, price key, the option it sets, the section of the example site it shows
  const ADDS = [
    ["gallery", "Photo gallery", "gallery"], ["booking", "Booking calendar", "booking:widget"], ["bot", "AI help bot", "aiBot"], ["seo", "Local SEO", "localSeo"],
    ["brand", "Basic brand kit", "basicBrandKit"], ["interactive", "Price estimator", "interactive"], ["stats", "Visitor stats", "analytics"],
  ];
  const S = { biz: "detail", tier: "growth", pages: 0, on: {} };
  let builder = null;
  const fact = () => cfg.tierFacts[S.tier];
  const included = (id, key) => (id === "interactive" ? fact().interactiveIncluded > 0 : id !== "booking" && cfg.options[key].includedIn.includes(S.tier));
  const has = (id, key) => included(id, key) || !!S.on[id];
  const selection = () => { const add = {}; ADDS.forEach(([id, , key]) => { if (cfg.options[key]) add[key] = !!S.on[id] && !included(id, key); }); return { type: "new", tier: S.tier, add, qty: { extraPages: S.pages, extraEditTime: 0, interactive: S.on.interactive && !included("interactive") ? 1 : 0 }, booking: { level: S.on.booking ? "widget" : "none", maintain: false }, complexInteractive: false }; };
  const look = () => { const o = { biz: S.biz, pages: fact().pages + S.pages }; ADDS.forEach(([id, , key]) => { o[id] = has(id, key); }); return o; };
  const tick = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  make.innerHTML = `
    <fieldset><legend>Example business</legend><div class="pick">${BIZ.map(([id, t]) => `<label><input type="radio" name="m-biz" value="${id}"${id === S.biz ? " checked" : ""} />${t}</label>`).join("")}</div></fieldset>
    <fieldset><legend>Package</legend><div class="pick pick--3">${tiers.map((t) => `<label><input type="radio" name="m-tier" value="${t.id}"${t.id === S.tier ? " checked" : ""} />${t.name}<small>${money(site.sale(t.build).now)}</small></label>`).join("")}</div></fieldset>
    <fieldset><legend>What it can do</legend><ul class="adds" role="list">
      <li><span class="step"><span class="step__ctl"><button type="button" data-page="-1" aria-label="One page fewer">&minus;</button><output data-pages aria-live="polite"></output><button type="button" data-page="1" aria-label="One page more">+</button></span><span class="adds__name">Pages</span></span><span class="adds__price" data-p="pages"></span></li>
      ${ADDS.map(([id, t]) => `<li><span class="adds__box">${tick}</span><label class="adds__name"><input type="checkbox" name="m-${id}" value="${id}" />${t}</label><span class="adds__price" data-p="${id}"></span></li>`).join("")}
    </ul></fieldset>
    <div class="make__total dark"><p class="make__sum" aria-live="polite"><strong data-total></strong><span data-month></span></p><p class="make__fine" data-fine></p><button class="btn" type="submit">Get this quoted</button></div>`;
  function paint(show) {
    const est = P.estimate(selection()), t = est.total, saved = (est.pkg.saved || 0) + (est.addOnSaved || 0);
    $("[data-pages]", make).textContent = fact().pages + S.pages; $('[data-page="-1"]', make).disabled = !S.pages; $('[data-page="1"]', make).disabled = S.pages >= cfg.options.extraPages.max;
    $('[data-p="pages"]', make).innerHTML = S.pages ? `${S.pages} extra` : `${price("extraPages")} each extra`;
    ADDS.forEach(([id, , key]) => { const inc = included(id, key), box = $(`[name="m-${id}"]`, make); box.checked = has(id, key); box.disabled = inc; $(`[data-p="${id}"]`, make).innerHTML = inc ? "Included" : price(key); });
    $("[data-total]", make).innerHTML = `${range(t.setupLo, t.setupHi)}`; $("[data-month]", make).textContent = `to build, then ${range(t.monthlyLo, t.monthlyHi)} a month`;
    $("[data-fine]", make).textContent = `${saved ? `Holiday sale: you save ${money(saved)}. ` : ""}Sales tax not included.`;
    if (builder) { builder.stage?.set(look(), show); engine.nudge(builder); }
  }
  make.addEventListener("change", (e) => { const n = e.target.name; if (n === "m-biz") { S.biz = e.target.value; paint("top"); } else if (n === "m-tier") { S.tier = e.target.value; paint("top"); } else { S.on[e.target.value] = e.target.checked; paint(e.target.checked ? e.target.value : "top"); } });
  make.addEventListener("click", (e) => { const b = e.target.closest("[data-page]"); if (b) { S.pages = Math.max(0, S.pages + Number(b.dataset.page)); paint("top"); } });
  make.addEventListener("submit", (e) => {
    e.preventDefault(); const KEY = "hq-package-builder-v2"; let old = {};
    try { old = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {}; sessionStorage.setItem(KEY, JSON.stringify({ ...old, state: selection(), picked: { type: true, tier: true }, qid: S.on.booking ? "provider" : "review" })); } catch {}
    location.href = "build-your-package.html?start=1";
  });
  paint();
  // Small screens: the help bubble would cover the running total, so it steps aside while the options are in view.
  new IntersectionObserver(([e]) => root.classList.toggle("bot-away", e.isIntersecting && innerWidth <= 1000), { rootMargin: "-45% 0px -10% 0px" }).observe(make);

  /* ================= the 3D, after the page itself is ready ================= */
  if (lite) return;
  const start = async () => {
    try {
      const f = document.fonts; if (f) await Promise.race([Promise.all(["700 20px 'Inter Tight'", "800 20px 'Inter Tight'", "500 20px 'Familjen Grotesk'", "600 20px 'Familjen Grotesk'", "700 20px 'Familjen Grotesk'"].map((x) => f.load(x))), new Promise((r) => setTimeout(r, 2500))]);
      engine = await import("../scene/engine.js?v=20261221a");
      street = engine.add(scene, { opts: { snow: !!site.holidayMode }, track: scrolls ? tour : null, now: true, onmount: addDots, onframe: placeDots, failed: () => { need(stills[stop]); root.classList.remove("tour-on"); spotsEl.replaceChildren(); card.hidden = true; pauseBtn.hidden = true; } });
      if (!street) return; street.pin = pin; street.top = headerH(); if (!scrolls) street.at = stop;
      builder = engine.add(makeScene, { onmount: (st) => st.set(look(), "top") });
      if (reduce) { engine.pause(true); return; }
      const setPause = (v) => { engine.pause(v); pauseBtn.setAttribute("aria-pressed", String(v)); pauseBtn.setAttribute("aria-label", v ? "Play the street animation" : "Pause the street animation"); };
      pauseBtn.hidden = false; pauseBtn.addEventListener("click", () => setPause(pauseBtn.getAttribute("aria-pressed") !== "true"));
      setPause(root.classList.contains("holiday-paused")); document.addEventListener("holiday:pause", (e) => setPause(e.detail));
    } catch (e) { console.warn("3D scenes didn't start; the pictures stay.", e); }
  };
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
