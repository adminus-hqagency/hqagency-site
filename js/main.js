/* =========================================================================
   SHARED PAGE BEHAVIOR
   Contact links · service blocks · pricing · help bot buttons · contact form
   ========================================================================= */

(function () {
  const site = window.SITE;
  const b = site.business;
  const esc = site.esc;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- Contact links stay in sync with config ---------- */
  document.querySelectorAll('[data-link="phone"]').forEach((a) => {
    if (!b.phoneHref) { (a.closest("[data-link-wrap]") || a).hidden = true; return; }
    a.href = `tel:${b.phoneHref}`;
    if (!a.dataset.keepText) a.textContent = b.phoneDisplay;
  });
  document.querySelectorAll('[data-link="email"]').forEach((a) => {
    if (!b.email) { (a.closest("[data-link-wrap]") || a).hidden = true; return; }
    a.href = `mailto:${b.email}`;
    if (!a.dataset.keepText) a.textContent = b.email;
  });
  document.querySelectorAll('[data-link="instagram"]').forEach((a) => {
    if (!b.instagramUrl) { (a.closest("[data-link-wrap]") || a).hidden = true; return; }
    a.href = b.instagramUrl;
    if (!a.dataset.keepText) a.textContent = b.instagramHandle;
  });

  /* ---------- Service blocks (services page), from SITE.services ---------- */
  const blocks = document.querySelector("[data-service-blocks]");
  if (blocks) {
    blocks.innerHTML = site.services.map((s, i) => `
      <section class="sec${i % 2 ? " tone" : ""}" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-title">
        <div class="wrap grid split${i % 2 ? " split--flip" : ""}">
          <div class="split__text">
            <span class="cols__num">${pad(i + 1)}</span>
            <h2 class="display h2" id="${esc(s.id)}-title">${esc(s.title)}</h2>
            <p class="lede" style="margin-top:1.25rem">${esc(s.summary)}</p>
            <p style="margin-top:1rem;color:var(--gray-700)">${esc(s.description)}</p>
            <h3 class="label" style="margin-top:1.75rem">A good fit for</h3>
            <ul class="ticks" style="margin-top:0.85rem">${s.fitFor.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          </div>
          <div class="split__media"><img class="plain" src="${esc(s.image)}" alt="${esc(s.imageAlt)}" width="1440" height="900" loading="lazy" decoding="async" /></div>
        </div>
      </section>`).join("");
  }

  /* ---------- Pricing, from SITE.pricing ---------- */
  const pr = site.pricing;
  const money = (n) => { const v = Math.round(Number(n) * 100) / 100; return "$" + v.toLocaleString("en-US", Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  // Holiday sale (SITE.holidayMode in js/config.js): one-time build prices only.
  const sale = (n) => (site.sale ? site.sale(n) : { on: false, now: n, was: n, saved: 0 });
  const was = (x) => `<s class="was"><span class="visually-hidden">Regular price </span>${money(x.was)}</s>`;
  const badge = (x) => (x.on ? `<span class="sale-badge">${esc(x.badge)}</span>` : "");
  const builderHref = (q) => `build-your-package.html?start=1${q ? "&" + q : ""}`;
  const tiersEl = document.querySelector("[data-pricing-tiers]");
  if (pr && tiersEl) {
    tiersEl.innerHTML = pr.tiers.map((t) => `
      <article class="tier${t.featured ? " tier--featured" : ""}" id="tier-${esc(t.id)}" aria-labelledby="tier-${esc(t.id)}-name">
        <div class="tier__top"><h3 class="tier__name" id="tier-${esc(t.id)}-name">${esc(t.name)}</h3>${t.featured ? '<span class="tier__badge">Most popular</span>' : ""}</div>
        <p class="tier__for">${esc(t.bestFor)}</p>
        ${(() => { const x = sale(t.build); return `<p class="tier__price">${x.on ? `<span class="visually-hidden">Holiday price </span>` : ""}<span class="tier__amount">${money(x.now)}</span> <span class="tier__unit">to build</span></p>${x.on ? `<p class="tier__was">${badge(x)} ${was(x)} <span>You save ${money(x.saved)}</span></p>` : ""}`; })()}
        <p class="tier__monthly">then ${money(t.monthly)} a month</p>
        <ul class="tier__list">${t.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <div class="actions"><a class="btn${t.featured ? " btn--accent" : ""}" href="${builderHref("tier=" + esc(t.id))}">Build with ${esc(t.name)}</a></div>
      </article>`).join("");
  }
  const cmpEl = document.querySelector("[data-pricing-compare]");
  if (pr && cmpEl) {
    const cell = (v) => v === true ? '<span class="yes">Yes</span>' : v === false ? '<span class="no">No</span>' : esc(v);
    cmpEl.innerHTML = `<table class="table">
      <caption class="visually-hidden">Features in each package</caption>
      <thead><tr><th scope="col">Feature</th>${pr.tiers.map((t) => `<th scope="col">${esc(t.name)}<span>${money(sale(t.build).now)} + ${money(t.monthly)}/mo</span></th>`).join("")}</tr></thead>
      <tbody>${pr.compare.map((r) => `<tr><th scope="row">${esc(r.label)}</th>${r.values.map((v) => `<td>${cell(v)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`;
  }
  const mini = document.querySelector("[data-pricing-mini]");
  if (pr && mini) {
    mini.innerHTML = pr.tiers.map((t) => `
      <a href="pricing.html#tier-${esc(t.id)}">
        <span class="mini__name">${esc(t.name)}${t.featured ? ' <span class="mini__tag">Most popular</span>' : ""}</span>
        ${(() => { const x = sale(t.build); return `<span class="mini__price">${money(x.now)}<span> to build</span></span>${x.on ? `<span class="mini__was">${badge(x)} ${was(x)} You save ${money(x.saved)}</span>` : ""}`; })()}
        <span class="mini__build">then ${money(t.monthly)} a month</span>
        <span class="mini__for">${esc(t.bestFor)}</span>
      </a>`).join("");
  }
  const aiPrice = document.querySelector("[data-ai-price]");
  if (pr && aiPrice) {
    const a = pr.aiAddon;
    aiPrice.innerHTML = `<span class="num">${money(a.setup)}</span> setup + <span class="num">${money(a.monthly)}</span> a month, up to ${a.chats.toLocaleString("en-US")} chats a month. Included in Pro + AI.${site.holidayMode && site.holiday.addOns ? ` <span class="sale-badge">${esc(site.holiday.badge)}</span> Holiday sale: <span class="num">${money(sale(a.setup).now)}</span> setup when you add it to a website package.` : ""}`;
    const feats = document.querySelector("[data-ai-features]");
    if (feats) feats.innerHTML = a.features.map((f) => `<li>${esc(f)}</li>`).join("");
  }
  const refreshEl = document.querySelector("[data-refresh-table]");
  if (pr && refreshEl) {
    refreshEl.innerHTML = `<div class="table-wrap"><table class="table" style="min-width:0">
      <caption class="visually-hidden">Refresh prices</caption>
      <thead><tr><th scope="col">Refresh of</th><th scope="col">To build</th><th scope="col">Monthly</th></tr></thead>
      <tbody>${pr.refresh.map((r) => `<tr><th scope="row">${esc(r.tier)}</th><td class="num">${(() => { const x = sale(r.build); return x.on ? `${was(x)} <strong>${money(x.now)}</strong>` : money(r.build); })()}</td><td class="num">${money(r.monthly)}/mo</td></tr>`).join("")}</tbody>
    </table></div>`;
    const ex = document.querySelector("[data-pricing-extras]");
    if (ex) ex.innerHTML = pr.extras.map((x) => `<li>${esc(x)}</li>`).join("");
  }
  document.querySelectorAll("[data-open-bot]").forEach((a) => {
    if (!site.helpBot || !site.helpBot.endpoint) { a.hidden = true; return; }
    a.addEventListener("click", (e) => { e.preventDefault(); if (window.HQBot && window.HQBot.open) window.HQBot.open(); });
  });
  document.querySelectorAll("[data-from]").forEach((el) => {
    if (!pr) return;
    const k = el.dataset.from;
    if (k === "bot") el.innerHTML = `${money(pr.aiAddon.setup)}<small>+ ${money(pr.aiAddon.monthly)}/mo</small>`;
    else { const r = k === "refresh" ? pr.refresh[0] : pr.tiers[0]; el.innerHTML = `From ${money(sale(r.build).now)}<small>+ ${money(r.monthly)}/mo</small>`; }
  });
  document.querySelectorAll("[data-hero-from]").forEach((el) => {
    const x = sale(pr.tiers[0].build);
    if (x.on) el.innerHTML = `${money(x.now)} ${was(x)}`;
  });
  // Any price in the copy: data-price="launch:build" | "pro:monthly" | "refresh:build" | "bot:setup" | "bot:monthly".
  // Build prices follow the holiday sale; everything comes from SITE.pricing, never from the HTML.
  document.querySelectorAll("[data-price]").forEach((el) => {
    if (!pr) return;
    const [k, f] = el.dataset.price.split(":");
    const row = k === "bot" ? pr.aiAddon : k === "refresh" ? pr.refresh[0] : pr.tiers.find((t) => t.id === k);
    if (!row) return;
    const v = f === "build" ? sale(row.build).now : row[f];
    if (v != null) el.textContent = money(v);
  });
  // The Pro + AI block on the home page
  document.querySelectorAll("[data-pro-price]").forEach((el) => {
    const t = pr && pr.tiers.find((x) => x.id === el.dataset.proPrice);
    if (!t) return;
    const x = sale(t.build);
    el.innerHTML = `<p class="pro__price">${x.on ? '<span class="visually-hidden">Holiday price </span>' : ""}<span class="pro__amount">${money(x.now)}</span> <span class="pro__unit">to build, up to ${esc(String(t.features[0] || "").replace(/^Up to /, ""))}</span>${x.on ? `<span class="pro__was">${badge(x)} ${was(x)} You save ${money(x.saved)}</span>` : ""}</p><p class="pro__monthly">then ${money(t.monthly)} a month for hosting, upkeep, the help bot and priority edits</p>`;
  });
  document.querySelectorAll("[data-ig]").forEach((el) => { el.insertAdjacentHTML("afterbegin", site.igIcon); });

  /* ---------- Form delivery: shared by the Contact page and the package builder ---------- */
  // Sends FormData to SITE.form.endpoint (Formspree, or Netlify Forms). Throws if it isn't
  // connected (err.code === "not-connected") or the service doesn't accept it.
  site.sendForm = async (data) => {
    if (!site.form || !site.form.endpoint) { const err = new Error("Form not connected"); err.code = "not-connected"; throw err; }
    const res = site.form.endpoint === "netlify"
      ? await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
      : await fetch(site.form.endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Form service returned ${res.status}`);
    return res;
  };

  /* ---------- Contact form ---------- */
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    const svc = form.querySelector("#service");
    if (svc) {
      svc.insertAdjacentHTML("beforeend", site.services.map((s) => `<option>${esc(s.title)}</option>`).join("") + "<option>Something else</option>");
      const pre = new URLSearchParams(location.search).get("service");
      if (pre && [...svc.options].some((o) => o.value === pre)) svc.value = pre;
    }
    const planSel = form.querySelector("#plan");
    if (planSel && site.pricing) {
      const opts = [...site.pricing.tiers.map((t) => ({ id: t.id, label: `${t.name} (${money(sale(t.build).now)}${sale(t.build).on ? " holiday price" : ""} + ${money(t.monthly)}/mo)` })),
        { id: "ai-bot", label: `AI help bot add-on (${money(site.pricing.aiAddon.setup)} + ${money(site.pricing.aiAddon.monthly)}/mo)` },
        { id: "unsure", label: "Not sure yet" }];
      planSel.insertAdjacentHTML("beforeend", opts.map((o) => `<option value="${esc(o.id)}">${esc(o.label)}</option>`).join(""));
      const plan = new URLSearchParams(location.search).get("plan");
      if (plan && opts.some((o) => o.id === plan)) {
        planSel.value = plan;
        if (svc && !svc.value) svc.value = plan === "ai-bot" ? "AI help bot" : "New website";
      }
    }
    const setup = form.querySelector("[data-setup-notice]");
    if (setup && !site.form.endpoint && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) setup.hidden = false;
    const result = document.querySelector("[data-form-result]");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let firstBad = null;
      form.querySelectorAll("[required]").forEach((el) => {
        const err = document.getElementById(`${el.id}-error`);
        const bad = !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
        el.setAttribute("aria-invalid", String(bad));
        if (err) err.textContent = bad ? (el.type === "email" && el.value ? "Enter a valid email address." : "This field is required.") : "";
        if (bad && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); return; }
      if (!site.form.endpoint) {
        const n = form.querySelector("[data-send-error]");
        n.hidden = false;
        n.innerHTML = `<strong>This form isn't connected yet, so your message was not sent.</strong>${b.email ? ` Please email <a href="mailto:${esc(b.email)}">${esc(b.email)}</a> instead.` : " Please try again later."}`;
        n.focus();
        return;
      }

      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        await site.sendForm(new FormData(form));
        form.hidden = true;
        result.hidden = false;
        result.innerHTML = `<h2 class="display">Message sent</h2><p>Thanks. We'll reply by email soon. Sending a message doesn't commit you to anything.</p>`;
        result.focus();
      } catch {
        const n = form.querySelector("[data-send-error]");
        n.hidden = false;
        n.textContent = `Nothing was sent. Please check your connection and try again${b.email ? `, or email ${b.email}` : ""}.`;
      } finally { btn.disabled = false; }
    });
  }
})();
