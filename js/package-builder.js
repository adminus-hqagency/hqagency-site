/* =========================================================================
   PACKAGE BUILDER (build-your-package.html)
   Display and form only. Every price comes from HQPackage.estimate()
   in js/package-pricing.js. Leads go to the same Formspree form as the
   Contact page (SITE.form.endpoint). Nothing here takes payment.
   ========================================================================= */

(function () {
  const form = document.querySelector("[data-pb-form]");
  if (!form || !window.HQPackage || !window.SITE) return;

  const P = window.HQPackage;
  const cfg = P.HQ_PACKAGE_PRICING;
  const B = P.base(); // packages, refresh and bot prices from SITE.pricing (js/config.js)
  const site = window.SITE;
  const esc = site.esc;
  const { money, range } = P;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const STEPS = ["Project", "Options", "Review", "Send"];
  const STORE = "hq-package-builder";

  /* ---------- state ---------- */
  const params = new URLSearchParams(location.search);
  let state = { type: "new", tier: "growth", add: {}, qty: {}, booking: { level: "none", maintain: false }, complexInteractive: false };
  let details = { provider: "", providerData: "", tax: { on: false, zip: "", addr: "" } };
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
    if (saved && saved.state) { state = { ...state, ...saved.state }; details = { ...details, ...saved.details, tax: { ...details.tax, ...(saved.details && saved.details.tax) } }; }
  } catch {}
  if (params.get("type")) state.type = params.get("type");
  if (params.get("tier")) state.tier = params.get("tier");
  state = { ...state, ...P.normalize(state) };

  let step = 1;
  let reached = 1;
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify({ state, details })); } catch {} };
  const est = () => P.estimate(state);
  const tierName = (id) => B.tiers[id].name;
  const priceOf = (key) => P.priceOf(key, cfg, site.pricing);
  const QUOTE = '<span class="pb-quote">Priced in your quote</span>';
  const setupMonthly = (setup, monthly) => `${money(setup)} setup + ${money(monthly)}/month`;

  /* ---------- re-render without losing keyboard focus ---------- */
  function keepFocus(fn) {
    const id = document.activeElement && document.activeElement.id;
    fn();
    if (id) { const el = document.getElementById(id); if (el) el.focus({ preventScroll: true }); }
  }

  /* ---------- progress ---------- */
  function renderProgress() {
    $("[data-pb-progress]").innerHTML = STEPS.map((label, i) => {
      const n = i + 1;
      const cur = n === step ? ' aria-current="step"' : "";
      const done = n < step ? " is-done" : "";
      const can = n <= reached && n !== step;
      return `<li class="pb-progress__item${done}"${cur}>
        <button type="button" data-goto="${n}" ${can ? "" : "disabled"}>
          <span class="pb-progress__num" aria-hidden="true">${n < step ? "&#10003;" : n}</span>
          <span class="pb-progress__label">${label}</span>
          <span class="visually-hidden">${n === step ? " (current step)" : n < step ? " (done)" : ""}</span>
        </button></li>`;
    }).join("");
  }

  /* ---------- step 1 ---------- */
  function fromPrice(type) {
    if (type === "bot") return setupMonthly(B.bot.setup, B.bot.monthly);
    const t = B.tiers[B.order[0]][type];
    return `From ${money(t.setup)} + ${money(t.monthly)}/month`;
  }
  function renderStep1() {
    $("[data-pb-types]").innerHTML = cfg.projectTypes.map((t) => `
      <label class="pb-card">
        <input type="radio" name="pb-type" id="pb-type-${t.id}" value="${t.id}" ${state.type === t.id ? "checked" : ""} />
        <span class="pb-card__title">${esc(t.label)}</span>
        <span class="pb-card__text">${esc(t.blurb)}</span>
        <span class="pb-card__price">${fromPrice(t.id)}</span>
      </label>`).join("");

    const isBot = state.type === "bot";
    $("[data-pb-tier-group]").hidden = isBot;
    $("[data-pb-bot-info]").hidden = !isBot;
    if (isBot) {
      const b = B.bot;
      $("[data-pb-bot-info]").innerHTML = `<div class="pb-callout">
        <p class="pb-group__label">AI help bot for your current website</p>
        <p class="pb-callout__price">${setupMonthly(b.setup, b.monthly)}</p>
        <ul class="pb-list">${b.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="pb-note">No website package needed. Monthly plans run for at least ${cfg.minimumMonths} months, then month to month.</p></div>`;
      return;
    }
    $("[data-pb-tiers]").innerHTML = B.order.map((id) => {
      const t = B.tiers[id];
      const p = t[state.type];
      return `<label class="pb-card pb-card--tier">
        <input type="radio" name="pb-tier" id="pb-tier-${id}" value="${id}" ${state.tier === id ? "checked" : ""} />
        ${t.featured ? '<span class="pb-card__badge">Most popular</span>' : ""}
        <span class="pb-card__title">${esc(t.name)}${state.type === "refresh" ? " refresh" : ""}</span>
        <span class="pb-card__big">${money(p.setup)}<span> setup</span></span>
        <span class="pb-card__monthly">+ ${money(p.monthly)}/month</span>
        <span class="pb-card__text">${esc(t.bestFor)}</span>
        <ul class="pb-list pb-list--tight">${t.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </label>`;
    }).join("");
  }

  /* ---------- step 2 ---------- */
  function qtyRow(id, label, detail, max) {
    const v = (state.qty && state.qty[id]) || 0;
    return `<div class="pb-row">
      <div class="pb-row__text">
        <label class="pb-row__label" for="pb-q-${id}">${esc(label)}</label>
        <p class="pb-row__detail" id="pb-q-${id}-d">${detail}</p>
      </div>
      <div class="pb-qty">
        <button type="button" class="pb-qty__btn" id="pb-q-${id}-minus" data-qty-step="-1" data-qty="${id}" aria-label="Remove one: ${esc(label)}" ${v <= 0 ? "disabled" : ""}>&minus;</button>
        <input class="pb-qty__input" id="pb-q-${id}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${v}" data-qty-input="${id}" aria-describedby="pb-q-${id}-d" />
        <button type="button" class="pb-qty__btn" id="pb-q-${id}-plus" data-qty-step="1" data-qty="${id}" aria-label="Add one: ${esc(label)}" ${v >= max ? "disabled" : ""}>+</button>
      </div>
    </div>`;
  }

  function toggleRow(id) {
    const o = cfg.options[id];
    const incl = (o.includedIn || []).includes(state.tier);
    const on = incl || !!state.add[id];
    let price;
    if (incl) price = `<span class="pb-tag">Included in ${esc(tierName(state.tier))}</span>`;
    else {
      const p = priceOf(id);
      price = p ? `+${money(p.setup || 0)}${p.monthly ? ` + ${money(p.monthly)}/month` : ""}` : QUOTE;
      const req = o.requires && cfg.options[o.requires];
      if (req && !(req.includedIn || []).includes(state.tier)) price += `<span class="pb-row__sub">Also adds the ${esc(req.label.toLowerCase())}</span>`;
    }
    return `<div class="pb-row pb-row--check${incl ? " is-included" : ""}">
      <input class="pb-check" type="checkbox" id="pb-add-${id}" data-add="${id}" ${on ? "checked" : ""} ${incl ? "disabled" : ""} ${o.detail ? `aria-describedby="pb-add-${id}-d"` : ""} />
      <div class="pb-row__text">
        <label class="pb-row__label" for="pb-add-${id}">${esc(o.label)}</label>
        ${o.detail ? `<p class="pb-row__detail" id="pb-add-${id}-d">${esc(o.detail)}</p>` : ""}
      </div>
      <p class="pb-row__price">${price}</p>
    </div>`;
  }

  function levelPrice(l) {
    if (l.id === "none") return "";
    if (l.includedIn && l.includedIn.includes(state.tier)) return `<span class="pb-tag">Included in ${esc(tierName(state.tier))}</span>`;
    const p = cfg.approvedPrices[`booking:${l.id}`];
    if (l.custom) return `Custom quote${p && p.startsAt ? `<span class="pb-row__sub">Starts around ${setupMonthly(p.startsAt.setup, p.startsAt.monthly)}</span>` : ""}`;
    if (!p) return QUOTE;
    if (p.setupRange) return `Estimated ${range(...p.setupRange)} setup${p.monthlyRange ? ` + ${range(...p.monthlyRange)}/month` : ""}`;
    return `+${money(p.setup || 0)} setup${p.monthly ? ` + ${money(p.monthly)}/month` : ""}`;
  }

  function renderStep2() {
    const box = $("[data-pb-options]");
    if (state.type === "bot") {
      box.innerHTML = `<div class="pb-callout"><p>A standalone AI help bot doesn't need any add-ons. We set it up from facts you approve and keep them up to date each month.</p><p class="pb-note">Want a new website or a refresh with it? Go back to step 1 and choose one; the bot is an add-on for Launch and Growth and included in Pro + AI.</p></div>`;
      return;
    }
    const t = B.tiers[state.tier];
    const o = cfg.options;
    const pages = t.pages + (state.qty.extraPages || 0);
    const inc = t.interactiveIncluded || 0;
    const per = (key, unit, monthly) => { const p = priceOf(key); if (!p) return `Priced in your written quote.`; if (p.setupRange) return `Estimated ${range(...p.setupRange)} ${unit}.`; return `${money(monthly ? p.monthly : p.setup)}${monthly ? "/month" : ""} ${unit}.`; };
    const lvl = cfg.booking.levels.find((l) => l.id === state.booking.level);
    const provider = details.provider.trim();

    const levels = cfg.booking.levels.map((l) => {
      const checked = state.booking.level === l.id;
      let extra = "";
      if (checked && l.maintainLabel) {
        const ap = cfg.approvedPrices[`booking:${l.id}`] || {};
        const m = ap.optionalMonthly ? `+${money(ap.optionalMonthly)}/month` : ap.optionalMonthlyRange ? `Estimated ${range(...ap.optionalMonthlyRange)}/month` : "Priced in your quote";
        const lab = l.maintainLabel;
        extra = `<div class="pb-level__extra">
          <input class="pb-check" type="checkbox" id="pb-maintain" data-maintain ${state.booking.maintain ? "checked" : ""} />
          <label for="pb-maintain">${esc(lab)} <span class="pb-row__sub">${m}. Optional: we keep it working when the provider changes things.</span></label>
        </div>`;
      }
      return `<div class="pb-level${checked ? " is-checked" : ""}">
        <input class="pb-radio" type="radio" name="pb-booking" id="pb-bk-${l.id}" value="${l.id}" ${checked ? "checked" : ""} aria-describedby="pb-bk-${l.id}-d" />
        <div class="pb-row__text">
          <label class="pb-row__label" for="pb-bk-${l.id}">${esc(l.label)}</label>
          <p class="pb-row__detail" id="pb-bk-${l.id}-d">${esc(l.plain)}</p>
        </div>
        <p class="pb-row__price">${levelPrice(l)}</p>
        ${extra}
      </div>`;
    }).join("");

    const providerFields = state.booking.level === "none" ? "" : `
      <div class="pb-provider">
        <div class="field">
          <label for="pb-provider">Which provider? <span class="req">(required)</span></label>
          <input class="input" id="pb-provider" type="text" list="pb-provider-list" autocomplete="off" value="${esc(details.provider)}" placeholder="Jobber, Calendly, Square…" data-detail="provider" aria-describedby="pb-provider-error" />
          <datalist id="pb-provider-list">${["Jobber", "Calendly", "Square", "Acuity Scheduling", "Housecall Pro", "Vagaro", "Booksy", "Toast", "HubSpot", "Google Calendar", "Not sure yet"].map((x) => `<option value="${x}"></option>`).join("")}</datalist>
          <p class="field__error" id="pb-provider-error"></p>
        </div>
        <div class="field">
          <label for="pb-provider-data">What information needs to move between your site and <span data-provider-name>${provider ? esc(provider) : "the provider"}</span>? <span class="req">(${lvl && lvl.needsData ? "required" : "optional"})</span></label>
          <textarea class="input pb-textarea-sm" id="pb-provider-data" data-detail="providerData" placeholder="For example: new quote requests with name, phone, address and job type go into Jobber." aria-describedby="pb-provider-data-error">${esc(details.providerData)}</textarea>
          <p class="field__error" id="pb-provider-data-error"></p>
        </div>
        ${lvl && lvl.apiDependent ? `<p class="pb-warn"><strong>We check before we promise.</strong> Whether this works depends on <span data-provider-name>${provider ? esc(provider) : "the provider"}</span> and the plan you're on. We confirm what its API allows before we quote a final price.</p>` : ""}
        <p class="pb-note">Your provider's subscription or usage fees are paid to them, separately from our fees.</p>
      </div>`;

    box.innerHTML = `
      <fieldset class="pb-group">
        <legend class="pb-group__label">Pages and words</legend>
        ${qtyRow("extraPages", o.extraPages.label, `${esc(t.name)} includes up to ${t.pages} pages. ${per("extraPages", "per extra page")}`, o.extraPages.max)}
        ${qtyRow("copywriting", o.copywriting.label, `We write the words for up to your ${pages} pages. ${per("copywriting", "per standard page")}`, pages)}
      </fieldset>

      <fieldset class="pb-group">
        <legend class="pb-group__label">Features</legend>
        ${["gallery", "basicBrandKit", "fullBrandKit", "localSeo", "analytics", "aiBot"].map(toggleRow).join("")}
      </fieldset>

      <fieldset class="pb-group">
        <legend class="pb-group__label">Interactive features</legend>
        ${qtyRow("interactive", inc ? "Extra interactive features" : "Interactive features", `${esc(cfg.interactive.detail)} ${inc ? `${esc(t.name)} includes ${inc} standard feature. ` : ""}${per("interactive", "each")}`, cfg.interactive.max)}
        <div class="pb-row pb-row--check">
          <input class="pb-check" type="checkbox" id="pb-complex" data-complex ${state.complexInteractive ? "checked" : ""} />
          <div class="pb-row__text"><label class="pb-row__label" for="pb-complex">${esc(cfg.interactive.complexLabel)}</label></div>
          <p class="pb-row__price">Custom quote</p>
        </div>
      </fieldset>

      <fieldset class="pb-group">
        <legend class="pb-group__label">Booking and outside connections</legend>
        <p class="pb-note pb-note--top">Choose one level for your booking or ordering workflow. Each level does more than the one before it.</p>
        <div class="pb-levels">${levels}</div>
        ${providerFields}
      </fieldset>

      <fieldset class="pb-group">
        <legend class="pb-group__label">Ongoing</legend>
        ${qtyRow("extraEditTime", o.extraEditTime.label, `${esc(t.name)} includes ${t.editMinutes} minutes of edits a month. ${per("extraEditTime", "for each extra 30 minutes", true)}`, o.extraEditTime.max)}
      </fieldset>`;
  }

  /* ---------- summary (aside, review, mobile bar) ---------- */
  function amount(lo, hi, suffix = "") { return lo === hi ? `${money(lo)}${suffix}` : `${range(lo, hi)}${suffix}`; }

  function upgradeHint(e) {
    if (state.type === "bot") return "";
    const i = B.order.indexOf(state.tier);
    const next = B.order[i + 1];
    if (!next) return "";
    const n = P.estimate({ ...state, tier: next });
    if (!e.quoted.length && n.fixed.setup <= e.fixed.setup) {
      return `<p class="pb-hint"><strong>${esc(tierName(next))} might suit you better.</strong> With these choices its setup is ${money(n.fixed.setup)} (${money(n.fixed.monthly)}/month), and it includes more. <button type="button" class="pb-linkbtn" data-switch-tier="${next}">Switch to ${esc(tierName(next))}</button></p>`;
    }
    return "";
  }

  function summaryHTML(e, full) {
    const line = (label, setup, monthly) => `<li><span>${esc(label)}</span><span>${[setup ? money(setup) : "", monthly ? `${money(monthly)}/mo` : ""].filter(Boolean).join(" + ") || "Included"}</span></li>`;
    const rangeLine = (r) => `<li><span>${esc(r.label)}</span><span>${range(r.setupLo, r.setupHi)}${r.monthlyHi ? ` + ${range(r.monthlyLo, r.monthlyHi)}/mo` : ""}</span></li>`;
    return `
      <div class="pb-sum">
        <p class="pb-sum__pkg"><span>${esc(e.pkg.label)}</span><span>${money(e.pkg.setup)} + ${money(e.pkg.monthly)}/mo</span></p>
        <details class="pb-sum__incl" ${full ? "open" : ""}><summary>What's included (${e.included.length})</summary>
          <ul class="pb-list pb-list--tight">${e.included.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>
        ${e.lines.length ? `<h3 class="pb-sum__h">Added</h3><ul class="pb-sum__lines">${e.lines.map((l) => line(l.label, l.setup, l.monthly)).join("")}</ul>` : ""}
        ${e.ranges.length ? `<h3 class="pb-sum__h">Estimated <span>subject to scope confirmation</span></h3><ul class="pb-sum__lines pb-sum__lines--est">${e.ranges.map(rangeLine).join("")}</ul>` : ""}
        ${e.quoted.length ? `<h3 class="pb-sum__h">Priced in your written quote</h3><ul class="pb-sum__lines pb-sum__lines--est">${e.quoted.map((q) => `<li><span>${esc(q.label)}</span><span>Quote</span></li>`).join("")}</ul>` : ""}
        ${e.custom.length ? `<h3 class="pb-sum__h">Custom quote <span>after a scope review</span></h3><ul class="pb-sum__lines pb-sum__lines--est">${e.custom.map((c) => `<li><span>${esc(c.label)}</span><span>${c.startsSetup ? `Starts around ${money(c.startsSetup)} + ${money(c.startsMonthly)}/mo` : "To be quoted"}</span></li>`).join("")}</ul>` : ""}
        <div class="pb-sum__totals${e.isExact ? "" : " is-range"}">
          <div><span class="pb-sum__tl">${e.isExact ? "Setup, one time" : e.ranges.length ? "Estimated setup" : "Setup so far"}</span><strong>${amount(e.total.setupLo, e.total.setupHi)}</strong></div>
          <div><span class="pb-sum__tl">${e.isExact ? "Monthly" : e.total.monthlyLo !== e.total.monthlyHi ? "Estimated monthly" : "Monthly so far"}</span><strong>${amount(e.total.monthlyLo, e.total.monthlyHi, "/mo")}</strong></div>
        </div>
        ${taxHTML(e)}
      ${full ? "" : `</div>`}`;
  }

  function summaryMoreHTML(e, full) {
    const sep = cfg.separateFees.slice();
    if (e.needsProvider) sep.push(`${details.provider.trim() || "Your booking provider"}'s subscription and usage fees`);
    return `${full ? "" : `<div class="pb-sum pb-sum--more">`}
        ${e.isExact ? "" : `<p class="pb-sum__fine">${e.ranges.length ? `Fixed-price items come to ${money(e.fixed.setup)} + ${money(e.fixed.monthly)}/mo. Ranges are firmed up in your written quote. ` : ""}${e.quoted.length || e.custom.length ? "Items marked Quote or Custom quote aren't in these totals; we price them in your written quote." : ""}</p>`}
        ${upgradeHint(e)}
        <p class="pb-sum__fine"><strong>Separate:</strong> ${sep.map(esc).join("; ")}. Paid to those companies, not to us.</p>
        <p class="pb-sum__fine">Monthly plans run for at least ${cfg.minimumMonths} months, then month to month.${full ? ` ${esc(cfg.taxNote)}` : ""}</p>
        ${full ? `<p class="pb-sum__edit"><button type="button" class="pb-linkbtn" data-goto="1">Change package</button>${state.type === "bot" ? "" : `<button type="button" class="pb-linkbtn" data-goto="2">Change options</button>`}</p>` : ""}
      </div>`;
  }

  /* ---------- sales tax (optional estimate) ---------- */
  const taxReady = () => details.tax.on && details.tax.rate;
  const taxDetails = () => ({ ...details, tax: taxReady() ? { ...details.tax, city: "" } : null });
  const title = (s) => String(s || "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const range2 = (lo, hi, suffix = "") => `${P.range2(lo, hi)}${suffix}`;

  function taxHTML(e) {
    const t = details.tax;
    const tx = taxReady() ? P.withTax(e, t.rate) : null;
    if (!tx) return `<p class="pb-sum__plus-tax">Plus sales tax</p>`;
    const where = `${P.pct(tx.rate)}${t.name ? `, ${esc(title(t.name))}` : ""}`;
    const soFar = e.isExact ? "" : " so far";
    return `
        <div class="pb-sum__tax">
          <p class="pb-sum__h">Estimated sales tax <span>${where}</span></p>
          <ul class="pb-sum__lines pb-sum__lines--est">
            <li><span>Tax on setup</span><span>${range2(tx.setupTaxLo, tx.setupTaxHi)}</span></li>
            <li><span>Tax on monthly</span><span>${range2(tx.monthlyTaxLo, tx.monthlyTaxHi, "/mo")}</span></li>
          </ul>
          <div class="pb-sum__totals is-range pb-sum__totals--tax">
            <div><span class="pb-sum__tl">Setup with tax${soFar}</span><strong>${range2(tx.setupLo, tx.setupHi)}</strong></div>
            <div><span class="pb-sum__tl">Monthly with tax${soFar}</span><strong>${range2(tx.monthlyLo, tx.monthlyHi, "/mo")}</strong></div>
          </div>
          <p class="pb-sum__fine">${t.zipOnly ? "Estimated from your ZIP code alone. The rate inside city limits is often higher, so add your street address for the exact rate." : "An estimate for that address."} Your invoice has the final tax.</p>
        </div>`;
  }

  const taxOn = $("#pb-tax-on"), taxFields = $("#pb-tax-fields"), taxZip = $("#pb-tax-zip"), taxAddr = $("#pb-tax-addr"), taxStatus = $("#pb-tax-status");
  let taxReq = 0, taxTimer = null;
  function setTaxStatus(msg, bad = false) { taxStatus.textContent = msg; taxStatus.classList.toggle("is-error", bad); taxZip.setAttribute("aria-invalid", String(bad)); }
  function clearRate() { Object.assign(details.tax, { rate: null, name: "", locationCode: "", period: "", zipOnly: false }); }

  async function lookupTax() {
    const t = details.tax;
    const zip = t.zip.trim();
    clearRate();
    if (!/^\d{5}(-?\d{4})?$/.test(zip)) { setTaxStatus(zip ? "Enter a 5-digit ZIP code." : "Enter your business ZIP code to see the tax.", !!zip); renderSummary(); return; }
    const id = ++taxReq;
    setTaxStatus("Looking up the rate…");
    const url = new URL(cfg.tax.lookupUrl);
    url.search = new URLSearchParams({ output: "xml", addr: t.addr.trim(), city: "", zip: zip.replace("-", "") }).toString();
    const ctrl = new AbortController();
    const kill = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, referrerPolicy: "no-referrer", credentials: "omit" });
      if (!res.ok) throw new Error(String(res.status));
      const r = P.parseRateXml(new DOMParser().parseFromString(await res.text(), "text/xml"));
      if (id !== taxReq) return;
      if (!r.ok || !P.withTax(est(), r.rate)) {
        setTaxStatus("We couldn't find that ZIP code in Washington. Outside Washington? We'll confirm on your quote whether any sales tax applies.", true);
      } else {
        Object.assign(t, { rate: r.rate, name: r.name, locationCode: r.locationCode, period: r.period, zipOnly: r.zipOnly || !t.addr.trim() });
        setTaxStatus(`${P.pct(r.rate)} sales tax${r.name ? ` in ${title(r.name)}` : ""}${t.zipOnly ? " (from your ZIP code)" : ""}.`);
      }
    } catch {
      if (id !== taxReq) return;
      setTaxStatus("The tax rate lookup isn't answering right now. Your quote will include the tax.", true);
    } finally { clearTimeout(kill); }
    renderSummary();
  }

  function syncTaxUI() {
    taxOn.checked = !!details.tax.on;
    taxFields.hidden = !details.tax.on;
    taxZip.value = details.tax.zip || "";
    taxAddr.value = details.tax.addr || "";
  }
  taxOn.addEventListener("change", () => {
    details.tax.on = taxOn.checked;
    taxFields.hidden = !taxOn.checked;
    if (taxOn.checked) { if (!details.tax.rate) lookupTax(); taxZip.focus(); }
    renderSummary();
  });
  taxZip.addEventListener("input", () => {
    details.tax.zip = taxZip.value;
    clearTimeout(taxTimer);
    if (/^\d{5}$/.test(taxZip.value.trim()) || /^\d{5}-?\d{4}$/.test(taxZip.value.trim())) taxTimer = setTimeout(lookupTax, 250);
    else { clearRate(); setTaxStatus(""); taxZip.setAttribute("aria-invalid", "false"); renderSummary(); }
  });
  taxZip.addEventListener("change", () => { clearTimeout(taxTimer); lookupTax(); });
  taxAddr.addEventListener("change", () => { details.tax.addr = taxAddr.value; if (details.tax.zip) lookupTax(); else save(); });
  taxAddr.addEventListener("input", () => { details.tax.addr = taxAddr.value; });

  function renderSummary() {
    const e = est();
    const open = $(".pb-summary .pb-sum__incl");
    $("[data-pb-summary]").innerHTML = summaryHTML(e, false);
    $("[data-pb-summary-more]").innerHTML = summaryMoreHTML(e, false);
    if (open && open.open) $(".pb-summary .pb-sum__incl").open = true;
    const tx = taxReady() ? P.withTax(e, details.tax.rate) : null;
    $("[data-pb-bar-totals]").innerHTML = tx
      ? `<span>${e.isExact ? "Setup" : "Setup so far"} <strong>${range2(tx.setupLo, tx.setupHi)}</strong></span><span>Monthly <strong>${range2(tx.monthlyLo, tx.monthlyHi, "/mo")}</strong> incl. est. tax</span>`
      : `<span>${e.isExact ? "Setup" : "Setup so far"} <strong>${amount(e.total.setupLo, e.total.setupHi)}</strong></span><span>Monthly <strong>${amount(e.total.monthlyLo, e.total.monthlyHi, "/mo")}</strong> + tax</span>`;
    if (step === 3) $("[data-pb-review]").innerHTML = summaryHTML(e, true) + summaryMoreHTML(e, true);
    if (step === 4) $("[data-pb-preview]").textContent = P.summaryText(e, taxDetails());
    save();
  }

  /* ---------- validation ---------- */
  function setErr(el, msg) {
    el.setAttribute("aria-invalid", String(!!msg));
    const err = document.getElementById(`${el.id}-error`);
    if (err) err.textContent = msg || "";
  }
  function validate(n) {
    let first = null;
    const need = (el, bad, msg) => { if (!el) return; setErr(el, bad ? msg : ""); if (bad && !first) first = el; };
    if (n === 2 && state.type !== "bot") {
      const e = est();
      if (e.needsProvider) need($("#pb-provider"), !details.provider.trim(), "Tell us which provider you use, or type “Not sure yet”.");
      if (e.needsDataDescription) need($("#pb-provider-data"), details.providerData.trim().length < 10, "Describe in a sentence what needs to move between the systems.");
    }
    if (n === 4) {
      $$("[required]", $('[data-step="4"]')).forEach((el) => {
        const v = el.value.trim();
        const badEmail = el.type === "email" && v && !/^\S+@\S+\.\S+$/.test(v);
        need(el, !v || badEmail, badEmail ? "Enter a valid email address." : "This field is required.");
      });
    }
    if (first) first.focus();
    return !first;
  }

  /* ---------- navigation ---------- */
  function go(n, focus = true) {
    step = Math.max(1, Math.min(4, n));
    reached = Math.max(reached, step);
    $$(".pb-step").forEach((s) => { s.hidden = Number(s.dataset.step) !== step; });
    $("[data-pb-back]").hidden = step === 1;
    $("[data-pb-next]").hidden = step === 4;
    $("[data-pb-submit]").hidden = step !== 4;
    $("[data-pb-submit-note]").hidden = step !== 4;
    $("[data-pb-next]").textContent = step === 3 ? "Looks right: continue" : "Next";
    if (step === 2) renderStep2();
    renderProgress();
    renderSummary();
    if (focus) {
      const h = $(`#pb-s${step}`);
      const top = $(".pb").getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      h.focus({ preventScroll: true });
    }
  }

  /* ---------- events ---------- */
  function setQty(id, v) {
    const max = Number($(`#pb-q-${id}`)?.max || 99);
    state.qty = { ...state.qty, [id]: Math.max(0, Math.min(max, Math.floor(Number(v)) || 0)) };
    state = { ...state, ...P.normalize(state) };
  }

  form.addEventListener("change", (ev) => {
    const t = ev.target;
    if (t.name === "pb-type") {
      state.type = t.value; state = { ...state, ...P.normalize(state) };
      keepFocus(renderStep1);
    } else if (t.name === "pb-tier") {
      state.tier = t.value; state = { ...state, ...P.normalize(state) };
    } else if (t.dataset.add) {
      const id = t.dataset.add;
      state.add = { ...state.add, [id]: t.checked };
      // keep "requires" honest both ways: full kit needs the basic kit
      Object.entries(cfg.options).forEach(([oid, o]) => {
        if (o.requires === id && !t.checked) state.add[oid] = false;
        if (oid === id && o.requires && t.checked) state.add[o.requires] = true;
      });
      keepFocus(renderStep2);
    } else if (t.name === "pb-booking") {
      state.booking = { level: t.value, maintain: false };
      keepFocus(renderStep2);
    } else if (t.hasAttribute("data-maintain")) {
      state.booking = { ...state.booking, maintain: t.checked };
    } else if (t.hasAttribute("data-complex")) {
      state.complexInteractive = t.checked;
    } else if (t.dataset.qtyInput) {
      setQty(t.dataset.qtyInput, t.value);
      keepFocus(renderStep2);
    } else return;
    renderSummary();
  });

  form.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.dataset.detail) {
      details[t.dataset.detail] = t.value;
      if (t.dataset.detail === "provider") $$("[data-provider-name]").forEach((x) => { x.textContent = t.value.trim() || "the provider"; });
      if (t.getAttribute("aria-invalid") === "true" && t.value.trim()) setErr(t, "");
      renderSummary();
    } else if (t.closest('[data-step="4"]') && t.getAttribute("aria-invalid") === "true" && t.value.trim()) {
      setErr(t, "");
    }
  });
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || !b.closest(".pb")) return;
    if (b.dataset.qtyStep) {
      const id = b.dataset.qty;
      setQty(id, (state.qty[id] || 0) + Number(b.dataset.qtyStep));
      keepFocus(renderStep2);
      const same = document.getElementById(b.id);
      if (same && same.disabled) document.getElementById(`pb-q-${id}`).focus();
      renderSummary();
    } else if (b.dataset.goto) {
      const n = Number(b.dataset.goto);
      if (n < step || n <= reached) go(n);
    } else if (b.dataset.switchTier) {
      state.tier = b.dataset.switchTier; state = { ...state, ...P.normalize(state) };
      renderStep1(); if (step === 2) renderStep2(); renderSummary();
    } else if (b.hasAttribute("data-pb-next")) {
      if (validate(step)) go(step + 1);
    } else if (b.hasAttribute("data-pb-back")) {
      go(step - 1);
    }
  });

  /* ---------- submit ---------- */
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (step !== 4 || !validate(4)) return;
    const errBox = $("[data-pb-error]");
    errBox.hidden = true;
    const e = est();
    const text = P.summaryText(e, taxDetails());
    const data = new FormData(form);
    ["pb-type", "pb-tier", "pb-booking"].forEach((k) => data.delete(k)); // builder controls, sent below in words
    const business = data.get("business");
    const q = e.selection.qty;
    data.set("_subject", `Package request: ${business} (${e.pkg.label})`);
    data.set("project_type", cfg.projectTypes.find((t) => t.id === state.type).label);
    data.set("package", `${e.pkg.label}: ${setupMonthly(e.pkg.setup, e.pkg.monthly)}`);
    data.set("options_selected", e.chosen.length ? e.chosen.join("\n") : "None");
    data.set("quantities", state.type === "bot" ? "n/a" : `Extra pages: ${q.extraPages}; Copywriting pages: ${q.copywriting}; Interactive features: ${q.interactive}; Extra edit time: ${q.extraEditTime * 30} min/month`);
    data.set("setup_estimate", e.ranges.length ? `${range(e.total.setupLo, e.total.setupHi)} (estimate)` : money(e.fixed.setup) + (e.isExact ? "" : " so far"));
    data.set("monthly_estimate", `${amount(e.total.monthlyLo, e.total.monthlyHi)}/month${e.isExact ? "" : e.ranges.length ? " (estimate)" : " so far"}`);
    data.set("to_price_in_quote", [...e.quoted, ...e.custom].map((x) => x.label).join("; ") || "Nothing");
    data.set("needs_scope_review", e.needsScope ? "Yes" : "No");
    if (e.needsProvider) { data.set("provider", details.provider.trim()); data.set("provider_data", details.providerData.trim()); }
    const tx = taxReady() ? P.withTax(e, details.tax.rate) : null;
    data.set("sales_tax", tx
      ? `Estimated ${P.pct(tx.rate)} (${title(details.tax.name)}, ZIP ${details.tax.zip.trim()}${details.tax.zipOnly ? ", ZIP only" : ""}): setup with tax ${P.range2(tx.setupLo, tx.setupHi)}, monthly with tax ${P.range2(tx.monthlyLo, tx.monthlyHi)}/month`
      : "Not estimated. Prices sent are before sales tax.");
    data.set("estimate_summary", text);

    const btn = $("[data-pb-submit]");
    btn.disabled = true;
    try {
      await site.sendForm(data); // same Formspree delivery as the Contact page (js/main.js)
      try { sessionStorage.removeItem(STORE); } catch {}
      $(".pb__grid").hidden = true;
      $(".pb-progress").hidden = true;
      $("[data-pb-bar]").hidden = true;
      const r = $("[data-pb-result]");
      r.hidden = false;
      r.innerHTML = `<h2 class="display">Request sent</h2>
        <p>Thanks${data.get("name") ? `, ${esc(String(data.get("name")).split(" ")[0])}` : ""}. We'll reply to ${esc(data.get("email"))} with a written quote, usually with a few questions first. Nothing has been charged, and sending this doesn't commit you to anything.</p>
        <p class="pb-group__label" style="margin-top:1.75rem">A copy of what you sent</p>
        <pre class="pb-preview">${esc(text)}</pre>
        <div class="form-result__actions"><a class="btn btn--dark" href="index.html">Back to home</a><a class="link-arrow" href="work.html">See our work <span class="arrow" aria-hidden="true">&rarr;</span></a></div>`;
      r.focus();
    } catch (err) {
      errBox.hidden = false;
      if (err && err.code === "not-connected") errBox.innerHTML = `<strong>This form isn't connected yet, so nothing was sent.</strong> Please email <a href="mailto:${esc(site.business.email)}">${esc(site.business.email)}</a>.`;
      else errBox.textContent = `Nothing was sent. Please check your connection and try again, or email ${site.business.email}.`;
      errBox.focus();
    } finally { btn.disabled = false; }
  });

  /* ---------- mobile bar: show only while the summary is off screen ---------- */
  const bar = $("[data-pb-bar]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((x) => bar.classList.toggle("is-hidden", x.isIntersecting)), { threshold: 0.05 });
    io.observe($(".pb-summary"));
  }

  renderStep1();
  syncTaxUI();
  go(1, false);
  if (details.tax.on && details.tax.zip) lookupTax(); // saved from earlier in this visit: refresh the rate
})();
