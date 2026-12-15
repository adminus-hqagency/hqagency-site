/* =========================================================================
   PACKAGE BUILDER (build-your-package.html)
   A full-screen box that asks one question at a time. Everything else on
   the page is hidden (and inert) while it is open. Every price comes from
   HQPackage.estimate() in js/package-pricing.js. Requests go to the same
   Formspree form as the Contact page (SITE.form.endpoint). No payment.
   ========================================================================= */

(function () {
  const root = document.querySelector("[data-pb]");
  if (!root || !window.HQPackage || !window.SITE) return;

  const P = window.HQPackage;
  const cfg = P.HQ_PACKAGE_PRICING;
  const B = P.base();
  const site = window.SITE;
  const esc = site.esc;
  const { money, range } = P;
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const STORE = "hq-package-builder-v2";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- state ---------- */
  const params = new URLSearchParams(location.search);
  let state = { type: "new", tier: "growth", add: {}, qty: {}, booking: { level: "none", maintain: false }, complexInteractive: false };
  let details = { provider: "", providerData: "", tax: { on: false, zip: "", addr: "" } };
  let contact = { business: "", name: "", email: "", phone: "", website: "", timeline: "", details: "" };
  let picked = { type: false, tier: false };
  let qid = "type";
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
    if (saved) {
      state = { ...state, ...saved.state };
      details = { ...details, ...saved.details, tax: { ...details.tax, ...(saved.details && saved.details.tax) } };
      contact = { ...contact, ...saved.contact };
      picked = { ...picked, ...saved.picked };
      qid = saved.qid || "type";
    }
  } catch {}
  if (params.get("type") && cfg.projectTypes.some((t) => t.id === params.get("type"))) { state.type = params.get("type"); picked.type = true; }
  if (params.get("tier") && B.tiers[params.get("tier")]) { state.tier = params.get("tier"); picked.tier = true; if (!params.get("type")) picked.type = true; }
  state = { ...state, ...P.normalize(state) };

  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify({ state, details, contact, picked, qid })); } catch {} };
  const est = () => P.estimate(state);
  const tierName = (id) => B.tiers[id].name;
  const priceOf = (key) => P.priceOf(key, cfg, site.pricing);
  const incl = (id) => (cfg.options[id].includedIn || []).includes(state.tier);
  const saleOn = !!P.holidayOf();
  // Holiday sale on add-ons: one-time setup prices only (monthly fees stay the same).
  const aoOn = saleOn && !!P.holidayOf().addOns;
  const aoff = (n) => P.addOnSale(n);
  const strike = (n) => (aoOn && n ? `<s><span class="visually-hidden">Regular price </span>${money(n)}</s> ` : "");
  const sm = (setup, monthly) => `${money(setup)} + ${money(monthly)}/mo`;
  const amount = (lo, hi, suffix = "") => (lo === hi ? `${money(lo)}${suffix}` : `${range(lo, hi)}${suffix}`);

  /* ---------- the question list (it changes with the answers) ---------- */
  function questions() {
    if (state.type === "bot") return ["type", "botInfo", "review", "about", "contact"];
    const list = ["type", "tier", "pages"];
    if (!incl("fullBrandKit")) list.push("brand");
    if (!["gallery", "localSeo", "analytics", "aiBot"].every(incl)) list.push("extras");
    list.push("interactive", "booking");
    const lvl = cfg.booking.levels.find((l) => l.id === state.booking.level);
    if (lvl && lvl.id !== "none") { if (lvl.maintainLabel) list.push("maintain"); list.push("provider"); }
    list.push("edits", "review", "about", "contact");
    return list;
  }

  /* ---------- small builders ---------- */
  const opt = ({ type = "radio", name, value, checked, disabled, title, text, price, tag, id }) => `
    <label class="opt">
      <input type="${type}" name="${name}" value="${esc(value)}" id="${id}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
      <span class="opt__title">${title}</span>
      ${text ? `<span class="opt__text">${text}</span>` : ""}
      ${tag ? `<span class="opt__tag">${tag}</span>` : ""}
      ${price ? `<span class="opt__price">${price}</span>` : ""}
    </label>`;
  const head = (title, help) => `<h2 class="qz__title" id="qz-title" tabindex="-1">${title}</h2>${help ? `<p class="qz__help">${help}</p>` : ""}`;
  const fieldset = (title, help, inner, cls = "") => `<fieldset aria-labelledby="qz-title" ${help ? 'aria-describedby="qz-help"' : ""}>${head(title, help).replace('class="qz__help"', 'class="qz__help" id="qz-help"')}<div class="qz__opts ${cls}">${inner}</div></fieldset>`;
  const per = (key, unit, monthly) => {
    const p = priceOf(key);
    if (!p) return "Priced in your written quote.";
    if (p.setupRange) return `Estimated ${range(aoff(p.setupRange[0]), aoff(p.setupRange[1]))} ${unit}${aoOn ? ` (holiday price, regularly ${range(...p.setupRange)})` : ""}.`;
    if (monthly) return `${money(p.monthly)}/month ${unit}.`;
    return `${money(aoff(p.setup))} ${unit}${aoOn ? ` (holiday price, regularly ${money(p.setup)})` : ""}.`;
  };
  const addPrice = (id) => {
    if (incl(id)) return `<small>Included in ${esc(tierName(state.tier))}</small>`;
    const p = priceOf(id);
    if (!p) return "<small>Priced in your quote</small>";
    return `+${money(aoff(p.setup || 0))}<small>${strike(p.setup)}${p.monthly ? `+ ${money(p.monthly)}/mo` : ""}</small>`;
  };
  const stepper = (id, label, max, note) => {
    const v = (state.qty && state.qty[id]) || 0;
    return `
      <div class="qz-stepper" role="group" aria-labelledby="qz-title">
        <button type="button" data-qty-step="-1" data-qty="${id}" aria-label="One fewer" ${v <= 0 ? "disabled" : ""}>&minus;</button>
        <input type="number" inputmode="numeric" id="qz-qty-${id}" data-qty-input="${id}" min="0" max="${max}" step="1" value="${v}" aria-label="${esc(label)}" aria-describedby="qz-qty-note" />
        <button type="button" data-qty-step="1" data-qty="${id}" aria-label="One more" ${v >= max ? "disabled" : ""}>+</button>
      </div>
      <p class="qz-stepper__note" id="qz-qty-note">${note}</p>`;
  };
  function levelPrice(l) {
    if (l.id === "none") return "";
    if (l.includedIn && l.includedIn.includes(state.tier)) return `<small>Included in ${esc(tierName(state.tier))}</small>`;
    const p = cfg.approvedPrices[`booking:${l.id}`];
    if (l.custom) return p && p.startsAt ? `From ${money(p.startsAt.setup)}<small>Custom quote</small>` : "<small>Custom quote</small>";
    if (!p) return "<small>Priced in your quote</small>";
    if (p.setupRange) return `${range(aoff(p.setupRange[0]), aoff(p.setupRange[1]))}<small>${aoOn ? `<s><span class="visually-hidden">Regular price </span>${range(...p.setupRange)}</s> ` : ""}${p.monthlyRange ? `+ ${range(...p.monthlyRange)}/mo, ` : ""}estimate</small>`;
    return `+${money(aoff(p.setup || 0))}<small>${strike(p.setup)}${p.monthly ? `+ ${money(p.monthly)}/mo` : ""}</small>`;
  }

  /* ---------- each question ---------- */
  const Q = {
    type: () => fieldset("What do you need?", "", cfg.projectTypes.map((t) => opt({
      name: "q-type", value: t.id, id: `qz-type-${t.id}`, checked: picked.type && state.type === t.id,
      title: esc(t.label), text: esc(t.blurb),
      price: t.id === "bot" ? `${money(B.bot.setup)}<small>+ ${money(B.bot.monthly)}/mo</small>` : `From ${money(P.salePrice(B.tiers[B.order[0]][t.id].setup))}<small>${saleOn ? `<s><span class="visually-hidden">Regular price </span>${money(B.tiers[B.order[0]][t.id].setup)}</s> ` : ""}+ ${money(B.tiers[B.order[0]][t.id].monthly)}/mo</small>`,
    })).join("")),

    tier: () => fieldset(state.type === "refresh" ? "Which refresh fits your business?" : "Which package fits your business?", "You can add more to any package in the next few questions.",
      B.order.map((id) => {
        const t = B.tiers[id], p = t[state.type];
        return opt({ name: "q-tier", value: id, id: `qz-tier-${id}`, checked: picked.tier && state.tier === id,
          title: `${esc(t.name)}${t.featured ? '<span class="qz__feature">Most popular</span>' : ""}`,
          text: `${esc(t.bestFor)} ${esc(t.includes.slice(0, 3).join(", "))}.`,
          price: `${money(P.salePrice(p.setup))}<small>${saleOn ? `<s><span class="visually-hidden">Regular price </span>${money(p.setup)}</s> ` : ""}+ ${money(p.monthly)}/mo</small>` });
      }).join("")),

    botInfo: () => `${head("The AI help bot, on your current site", `${money(B.bot.setup)} setup, then ${money(B.bot.monthly)} a month. No website package needed.`)}
      <ul class="ticks">${B.bot.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="qz__note">Monthly plans run for at least ${cfg.minimumMonths} months, then month to month. Want a website too? Go back and choose one: the bot is an add-on for Launch and Growth and included in Pro + AI.</p>`,

    pages: () => {
      const t = B.tiers[state.tier];
      return `${head("How many pages beyond the ones included?", `${esc(t.name)} includes up to ${t.pages} pages, such as home, services, about and contact. ${per("extraPages", "per extra page")}`)}
        ${stepper("extraPages", "Extra pages", cfg.options.extraPages.max, `${t.pages + (state.qty.extraPages || 0)} pages in total`)}`;
    },


    brand: () => {
      const basicIn = incl("basicBrandKit");
      const cur = state.add.fullBrandKit ? "full" : (state.add.basicBrandKit || basicIn) ? "basic" : "none";
      const fp = priceOf("fullBrandKit"), bp = priceOf("basicBrandKit");
      const opts = [];
      if (!basicIn) opts.push(opt({ name: "q-brand", value: "none", id: "qz-brand-none", checked: cur === "none", title: "No, my logo and colors are ready", text: "We design from what you already have." }));
      opts.push(opt({ name: "q-brand", value: "basic", id: "qz-brand-basic", checked: cur === "basic", title: esc(cfg.options.basicBrandKit.label), text: esc(cfg.options.basicBrandKit.detail || "Logo cleanup, icons and a share image."), price: addPrice("basicBrandKit") }));
      opts.push(opt({ name: "q-brand", value: "full", id: "qz-brand-full", checked: cur === "full", title: esc(cfg.options.fullBrandKit.label), text: esc(cfg.options.fullBrandKit.detail || ""),
        price: fp ? `+${money(aoff(fp.setup || 0))}<small>${strike(fp.setup)}${!basicIn && bp ? `plus the ${money(aoff(bp.setup))} basic kit` : ""}</small>` : "<small>Priced in your quote</small>" }));
      return fieldset("Do you need help with your brand?", "", opts.join(""));
    },

    extras: () => fieldset("Anything else to add?", "Pick as many as you like, or none.", ["gallery", "localSeo", "analytics", "aiBot"].map((id) => {
      const o = cfg.options[id], inc = incl(id);
      return opt({ type: "checkbox", name: "q-extra", value: id, id: `qz-add-${id}`, checked: inc || !!state.add[id], disabled: inc,
        title: esc(o.label), text: esc(o.detail || ""), price: addPrice(id) });
    }).join("")),

    interactive: () => {
      const t = B.tiers[state.tier], inc = t.interactiveIncluded || 0;
      return `${head(inc ? "Any extra interactive features?" : "Do you want interactive features?", `${esc(cfg.interactive.detail)} ${inc ? `${esc(t.name)} includes ${inc}. ` : ""}${per("interactive", "each")}`)}
        ${stepper("interactive", "Interactive features", cfg.interactive.max, `${state.qty.interactive || 0} added`)}
        <div class="qz__opts">${opt({ type: "checkbox", name: "q-complex", value: "1", id: "qz-complex", checked: state.complexInteractive, title: esc(cfg.interactive.complexLabel), price: "<small>Custom quote</small>" })}</div>`;
    },

    booking: () => fieldset("How should customers book or order?", "Pick one. Each choice does more than the one above it.", cfg.booking.levels.map((l) => opt({
      name: "q-booking", value: l.id, id: `qz-bk-${l.id}`, checked: state.booking.level === l.id, title: esc(l.label), text: esc(l.plain), price: levelPrice(l),
    })).join("")),

    maintain: () => {
      const l = cfg.booking.levels.find((x) => x.id === state.booking.level);
      const ap = cfg.approvedPrices[`booking:${l.id}`] || {};
      const m = ap.optionalMonthly ? `+${money(ap.optionalMonthly)}<small>a month</small>` : ap.optionalMonthlyRange ? `${range(...ap.optionalMonthlyRange)}<small>a month, estimate</small>` : "<small>Priced in your quote</small>";
      return fieldset("Should we keep it working for you?", `Optional: ${esc(l.maintainLabel.replace(/^HQ maintains/, "we maintain"))}, fixing it when the provider changes things.`,
        opt({ name: "q-maintain", value: "yes", id: "qz-maintain-yes", checked: state.booking.maintain, title: "Yes, keep it working for me", price: m })
        + opt({ name: "q-maintain", value: "no", id: "qz-maintain-no", checked: !state.booking.maintain, title: "No thanks, I&rsquo;ll handle it" }), "qz__opts--2");
    },

    provider: () => {
      const l = cfg.booking.levels.find((x) => x.id === state.booking.level);
      const name = details.provider.trim() || "the provider";
      return `${head("Which booking or ordering provider do you use?", "So we can check what it allows before we quote.")}
        <div class="form">
          <div class="field field--full">
            <label for="qz-provider">Provider <span class="req">(required)</span></label>
            <input class="input" id="qz-provider" type="text" list="qz-provider-list" autocomplete="off" value="${esc(details.provider)}" placeholder="Jobber, Calendly, Square…" data-detail="provider" aria-describedby="qz-provider-error" />
            <datalist id="qz-provider-list">${["Jobber", "Calendly", "Square", "Acuity Scheduling", "Housecall Pro", "Vagaro", "Booksy", "Toast", "HubSpot", "Google Calendar", "Not sure yet"].map((x) => `<option value="${x}"></option>`).join("")}</datalist>
            <p class="field__error" id="qz-provider-error"></p>
          </div>
          <div class="field field--full">
            <label for="qz-provider-data">What information needs to move between your site and ${esc(name)}? <span class="req">(${l.needsData ? "required" : "optional"})</span></label>
            <textarea class="input" id="qz-provider-data" data-detail="providerData" placeholder="For example: new quote requests with name, phone, address and job type go into Jobber." aria-describedby="qz-provider-data-error">${esc(details.providerData)}</textarea>
            <p class="field__error" id="qz-provider-data-error"></p>
          </div>
        </div>
        ${l.apiDependent ? `<p class="qz__warn"><strong>We check before we promise.</strong> Whether this works depends on the provider and your plan with them. We confirm what its API allows before we quote a final price.</p>` : ""}
        <p class="qz__note">Your provider&rsquo;s own fees are paid to them, separately from ours.</p>`;
    },

    edits: () => {
      const t = B.tiers[state.tier];
      return `${head("Do you need more edit time each month?", `${esc(t.name)} includes ${t.editMinutes} minutes of edits a month. Add time in 30-minute blocks. ${per("extraEditTime", "for each extra 30 minutes", true)}`)}
        ${stepper("extraEditTime", "Extra 30-minute blocks", cfg.options.extraEditTime.max, `${t.editMinutes + 30 * (state.qty.extraEditTime || 0)} minutes a month in total`)}`;
    },

    review: () => `${head("Your estimate", "Check it over. Fixed prices are fixed; ranges and custom items are confirmed in your written quote.")}
      <div data-pb-sum>${summaryHTML()}</div>
      <div class="pb-tax">
        <label class="pb-switch"><input type="checkbox" role="switch" id="qz-tax-on" ${details.tax.on ? "checked" : ""} aria-describedby="qz-tax-note" /> Show estimated sales tax</label>
        <p class="pb-fine" id="qz-tax-note">${esc(cfg.taxNote)}</p>
        <div class="pb-tax__fields" ${details.tax.on ? "" : "hidden"} data-pb-taxfields>
          <div class="field"><label for="qz-tax-zip">Business ZIP code</label><input class="input" id="qz-tax-zip" inputmode="numeric" autocomplete="postal-code" maxlength="10" placeholder="99336…" spellcheck="false" value="${esc(details.tax.zip)}" aria-describedby="qz-tax-status" /></div>
          <div class="field"><label for="qz-tax-addr">Street address <span class="req">(optional, for an exact rate)</span></label><input class="input" id="qz-tax-addr" autocomplete="address-line1" placeholder="123 Main St…" value="${esc(details.tax.addr)}" aria-describedby="qz-tax-status" /></div>
          <p class="pb-tax__status" id="qz-tax-status" role="status" aria-live="polite"></p>
        </div>
      </div>`,

    about: () => `${head("Tell us about your business", "")}
      <div class="form">
        <div class="field field--full"><label for="qz-business">Business name <span class="req">(required)</span></label><input class="input" id="qz-business" data-contact="business" autocomplete="organization" required value="${esc(contact.business)}" aria-describedby="qz-business-error" /><p class="field__error" id="qz-business-error"></p></div>
        <div class="field field--full"><label for="qz-website">Current website <span class="req">(optional)</span></label><input class="input" id="qz-website" data-contact="website" inputmode="url" autocomplete="url" spellcheck="false" placeholder="yourbusiness.com…" value="${esc(contact.website)}" /></div>
        <div class="field field--full"><label for="qz-timeline">When do you want it live? <span class="req">(required)</span></label>
          <select class="input" id="qz-timeline" data-contact="timeline" required aria-describedby="qz-timeline-error">
            ${["", "As soon as possible", "Within a month", "In 1 to 3 months", "In more than 3 months", "Just exploring"].map((x) => `<option value="${x}" ${contact.timeline === x ? "selected" : ""}>${x || "Choose one"}</option>`).join("")}
          </select><p class="field__error" id="qz-timeline-error"></p></div>
      </div>`,

    contact: () => `${head("Where should we send your quote?", "We reply by email with a written quote, usually with a few questions first.")}
      <div class="form">
        <div class="field"><label for="qz-name">Your name <span class="req">(required)</span></label><input class="input" id="qz-name" data-contact="name" autocomplete="name" required value="${esc(contact.name)}" aria-describedby="qz-name-error" /><p class="field__error" id="qz-name-error"></p></div>
        <div class="field"><label for="qz-email">Email <span class="req">(required)</span></label><input class="input" id="qz-email" type="email" data-contact="email" autocomplete="email" spellcheck="false" required value="${esc(contact.email)}" aria-describedby="qz-email-error" /><p class="field__error" id="qz-email-error"></p></div>
        <div class="field field--full"><label for="qz-phone">Phone <span class="req">(optional)</span></label><input class="input" id="qz-phone" type="tel" data-contact="phone" autocomplete="tel" value="${esc(contact.phone)}" /></div>
        <div class="field field--full"><label for="qz-details">About the project <span class="req">(required)</span></label><textarea class="input" id="qz-details" data-contact="details" required aria-describedby="qz-details-hint qz-details-error">${esc(contact.details)}</textarea>
          <p class="hint" id="qz-details-hint">What does your business do, and what should the site help people do: call, book, visit or buy?</p><p class="field__error" id="qz-details-error"></p></div>
        <div class="hp-field" aria-hidden="true"><label for="qz-gotcha">Leave this field empty</label><input id="qz-gotcha" name="_gotcha" type="text" tabindex="-1" autocomplete="off" /></div>
        <p class="notice notice--error" data-pb-error tabindex="-1" role="alert" hidden></p>
      </div>
      <p class="qz__note">Sending this doesn&rsquo;t charge you or commit you to anything. Formspree delivers it to us; see our <a href="privacy.html" target="_blank" rel="noopener">privacy policy<span class="visually-hidden"> (opens in a new tab)</span></a>.</p>`,
  };

  /* ---------- the estimate ---------- */
  const taxReady = () => details.tax.on && details.tax.rate;
  const taxDetails = () => ({ ...details, tax: taxReady() ? { ...details.tax, city: "" } : null });
  const title = (s) => String(s || "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  function footEstimate() {
    if (!picked.type || (state.type !== "bot" && !picked.tier)) return "Your estimate shows here as you answer.";
    const e = est();
    const tx = taxReady() ? P.withTax(e, details.tax.rate) : null;
    const so = e.isExact ? "" : " so far";
    if (tx) return `Estimate${so}: <strong>${P.range2(tx.setupLo, tx.setupHi)}</strong> + <strong>${P.range2(tx.monthlyLo, tx.monthlyHi)}/mo</strong> incl. est. tax`;
    return `Estimate${so}: <strong>${amount(e.total.setupLo, e.total.setupHi)}</strong> + <strong>${amount(e.total.monthlyLo, e.total.monthlyHi, "/mo")}</strong> + tax`;
  }

  function summaryHTML() {
    const e = est();
    const row = (l, r) => `<div class="pb-sum__row"><span>${l}</span><span>${r}</span></div>`;
    const sep = cfg.separateFees.slice();
    if (e.needsProvider) sep.push(`${details.provider.trim() || "Your booking provider"}'s subscription and usage fees`);
    const tx = taxReady() ? P.withTax(e, details.tax.rate) : null;
    const i = B.order.indexOf(state.tier), next = B.order[i + 1];
    let hint = "";
    if (state.type !== "bot" && next) {
      const n = P.estimate({ ...state, tier: next });
      if (!e.quoted.length && n.fixed.setup <= e.fixed.setup) hint = `<p class="pb-hint"><strong>${esc(tierName(next))} might suit you better.</strong> With these choices its setup is ${money(n.fixed.setup)} (${money(n.fixed.monthly)}/month), and it includes more. <button type="button" class="pb-linkbtn" data-switch-tier="${next}">Switch to ${esc(tierName(next))}</button></p>`;
    }
    return `
      <div class="pb-sum">
        ${row(`<strong>${esc(e.pkg.label)}</strong>`, e.pkg.saved ? `<s><span class="visually-hidden">Regular price </span>${money(e.pkg.listSetup)}</s> ${sm(e.pkg.setup, e.pkg.monthly)}` : sm(e.pkg.setup, e.pkg.monthly))}
        ${e.pkg.saved ? `<div class="pb-sum__row pb-sum__sale"><span><span class="sale-badge">${Math.round(e.pkg.discount * 100)}% OFF</span> Holiday sale on the build price</span><span>You save ${money(e.pkg.saved)}</span></div>` : ""}
        ${e.addOnSaved ? `<div class="pb-sum__row pb-sum__sale"><span><span class="sale-badge">${Math.round(e.pkg.discount * 100)}% OFF</span> Holiday sale on add-ons</span><span>You save ${money(e.addOnSaved)}</span></div>` : ""}
        <details class="pb-sum__incl"><summary>What&rsquo;s included (${e.included.length})</summary><ul>${e.included.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>
        ${e.lines.length ? `<p class="pb-sum__h">Added</p>${e.lines.map((l) => row(esc(l.label), [l.setup ? `${l.listSetup ? strike(l.listSetup) : ""}${money(l.setup)}` : "", l.monthly ? `${money(l.monthly)}/mo` : ""].filter(Boolean).join(" + ") || "Included")).join("")}` : ""}
        ${e.ranges.length ? `<p class="pb-sum__h">Estimated <span>(subject to scope confirmation)</span></p>${e.ranges.map((r) => row(esc(r.label), `${r.listSetupHi ? `<s><span class="visually-hidden">Regular price </span>${range(r.listSetupLo, r.listSetupHi)}</s> ` : ""}${range(r.setupLo, r.setupHi)}${r.monthlyHi ? ` + ${range(r.monthlyLo, r.monthlyHi)}/mo` : ""}`)).join("")}` : ""}
        ${e.quoted.length ? `<p class="pb-sum__h">Priced in your written quote</p>${e.quoted.map((q) => row(esc(q.label), "Quote")).join("")}` : ""}
        ${e.custom.length ? `<p class="pb-sum__h">Custom quote <span>(after a scope review)</span></p>${e.custom.map((c) => row(esc(c.label), c.startsSetup ? `From ${sm(c.startsSetup, c.startsMonthly)}` : "To be quoted")).join("")}` : ""}
      </div>
      <div class="pb-totals">
        <div><span>${e.isExact ? "Setup, one time" : e.ranges.length ? "Estimated setup" : "Setup so far"}</span><strong>${amount(e.total.setupLo, e.total.setupHi)}</strong></div>
        <div><span>${e.isExact ? "Monthly" : "Monthly so far"}</span><strong>${amount(e.total.monthlyLo, e.total.monthlyHi, "/mo")}</strong></div>
      </div>
      ${tx ? `<div class="pb-totals pb-totals--tax">
        <div><span>Setup with ${P.pct(tx.rate)} tax</span><strong>${P.range2(tx.setupLo, tx.setupHi)}</strong></div>
        <div><span>Monthly with tax</span><strong>${P.range2(tx.monthlyLo, tx.monthlyHi)}/mo</strong></div>
      </div><p class="pb-fine">${details.tax.zipOnly ? "Estimated from your ZIP code alone; the rate inside city limits is often higher, so add your street address for the exact rate." : "An estimate for that address."} Your invoice has the final tax.</p>` : `<p class="pb-fine">Plus sales tax.</p>`}
      ${!e.isExact && (e.quoted.length || e.custom.length) ? `<p class="pb-fine">Items marked Quote or Custom quote aren&rsquo;t in these totals.</p>` : ""}
      ${hint}
      <p class="pb-fine"><strong>Separate:</strong> ${sep.map(esc).join("; ")}. Paid to those companies, not to us.</p>
      <p class="pb-fine">Monthly plans run for at least ${cfg.minimumMonths} months, then month to month.</p>`;
  }

  /* ---------- render ---------- */
  let animate = false;
  function render(focus = true) {
    const list = questions();
    if (!list.includes(qid)) qid = list[Math.min(list.length - 1, Math.max(0, list.indexOf("review")))] || "type";
    const i = list.indexOf(qid), n = list.length;
    const last = i === n - 1;
    const label = qid === "review" ? "Your estimate" : qid === "about" || qid === "contact" ? "Almost done" : `Question ${i + 1} of ${list.indexOf("review")}`;
    root.innerHTML = `
      <form class="qz__box" novalidate data-pb-form>
        <div class="qz__top">
          <span class="qz__count">${label}</span>
          <button class="qz__exit" type="button" data-pb-close>Save and exit <span aria-hidden="true">&times;</span></button>
        </div>
        <div class="qz__bar" aria-hidden="true"><span style="width:${Math.round(((i + 1) / n) * 100)}%"></span></div>
        <div class="qz__body"><div class="qz__q" ${animate && !reduce ? "data-anim" : ""}>${Q[qid]()}</div></div>
        <div class="qz__foot">
          <button class="btn btn--line qz__back" type="button" data-pb-back ${i === 0 ? "hidden" : ""}>Back</button>
          <p class="qz__est" data-pb-est>${footEstimate()}</p>
          <button class="btn" type="submit" data-pb-next>${last ? "Send for a written quote" : qid === "review" ? "Looks right" : "Next"}</button>
        </div>
      </form>`;
    animate = true;
    $(".qz__body").scrollTop = 0;
    if (focus) $("#qz-title").focus({ preventScroll: true });
    if (qid === "review" && details.tax.on && details.tax.zip && !details.tax.rate) lookupTax();
    save();
  }
  function refreshLive() {
    const foot = $("[data-pb-est]");
    if (foot) foot.innerHTML = footEstimate();
    const sum = $("[data-pb-sum]");
    if (sum) { const open = $(".pb-sum__incl", sum)?.open; sum.innerHTML = summaryHTML(); if (open) $(".pb-sum__incl", sum).open = true; }
    save();
  }
  function rerenderKeepFocus() {
    const id = document.activeElement && document.activeElement.id;
    animate = false;
    render(false);
    const el = id && document.getElementById(id);
    if (el && !el.disabled) el.focus({ preventScroll: true });
    else $("#qz-title").focus({ preventScroll: true });
  }

  /* ---------- open and close ---------- */
  let opener = null;
  const others = () => [...document.body.children].filter((el) => el !== root && el.tagName !== "SCRIPT");
  function open() {
    opener = document.activeElement;
    document.body.append(root); // outside <main>, so the rest of the page can be made inert
    root.hidden = false;
    others().forEach((el) => { el.inert = true; el.setAttribute("data-pb-inert", ""); });
    document.body.classList.add("qz-open");
    animate = false;
    render();
  }
  function close() {
    save();
    root.hidden = true;
    root.innerHTML = "";
    document.querySelectorAll("[data-pb-inert]").forEach((el) => { el.inert = false; el.removeAttribute("data-pb-inert"); });
    document.body.classList.remove("qz-open");
    showResume();
    const back = opener && document.contains(opener) ? opener : document.querySelector("[data-pb-open]");
    if (back) back.focus();
  }

  /* ---------- validation ---------- */
  function setErr(el, msg) {
    el.setAttribute("aria-invalid", String(!!msg));
    const err = document.getElementById(`${el.id}-error`);
    if (err) err.textContent = msg || "";
  }
  function validate() {
    let first = null;
    const need = (el, bad, msg) => { if (!el) return; setErr(el, bad ? msg : ""); if (bad && !first) first = el; };
    if (qid === "type" && !picked.type) return choose();
    if (qid === "tier" && !picked.tier) return choose();
    if (qid === "provider") {
      const e = est();
      need($("#qz-provider"), !details.provider.trim(), "Tell us which provider you use, or type “Not sure yet”.");
      if (e.needsDataDescription) need($("#qz-provider-data"), details.providerData.trim().length < 10, "Describe in a sentence what needs to move between the systems.");
    }
    if (qid === "about" || qid === "contact") {
      $$("[required]").forEach((el) => {
        const v = el.value.trim();
        const badEmail = el.type === "email" && v && !/^\S+@\S+\.\S+$/.test(v);
        need(el, !v || badEmail, badEmail ? "Enter a valid email address." : "This field is required.");
      });
    }
    if (first) first.focus();
    return !first;
  }
  function choose() {
    if (!$("[data-pb-choose]")) { $(".qz__q").insertAdjacentHTML("beforeend", '<p class="field__error" data-pb-choose role="alert" style="margin-top:1rem">Choose one option to continue.</p>'); }
    const first = $(".qz__opts input");
    if (first) first.focus();
    return false;
  }

  /* ---------- navigation ---------- */
  function go(delta) {
    const list = questions();
    const i = list.indexOf(qid);
    qid = list[Math.max(0, Math.min(list.length - 1, i + delta))];
    render();
  }

  /* ---------- events ---------- */
  let pointerAt = 0;
  root.addEventListener("pointerdown", (e) => { if (e.target.closest(".opt")) pointerAt = Date.now(); });

  function setQty(id, v, max) {
    state.qty = { ...state.qty, [id]: Math.max(0, Math.min(max, Math.floor(Number(v)) || 0)) };
    state = { ...state, ...P.normalize(state) };
  }

  root.addEventListener("change", (ev) => {
    const t = ev.target;
    let advance = false;
    if (t.name === "q-type") { state.type = t.value; picked.type = true; state = { ...state, ...P.normalize(state) }; advance = true; }
    else if (t.name === "q-tier") { state.tier = t.value; picked.tier = true; state = { ...state, ...P.normalize(state) }; advance = true; }
    else if (t.name === "q-brand") {
      state.add = { ...state.add, basicBrandKit: t.value !== "none" && !incl("basicBrandKit"), fullBrandKit: t.value === "full" };
      advance = true;
    } else if (t.name === "q-extra") { state.add = { ...state.add, [t.value]: t.checked }; }
    else if (t.name === "q-complex") { state.complexInteractive = t.checked; }
    else if (t.name === "q-booking") { state.booking = { level: t.value, maintain: false }; advance = true; }
    else if (t.name === "q-maintain") { state.booking = { ...state.booking, maintain: t.value === "yes" }; advance = true; }
    else if (t.dataset.qtyInput) { setQty(t.dataset.qtyInput, t.value, Number(t.max)); rerenderKeepFocus(); return; }
    else if (t.id === "qz-tax-on") {
      details.tax.on = t.checked;
      $("[data-pb-taxfields]").hidden = !t.checked;
      if (t.checked) { if (!details.tax.rate) lookupTax(); $("#qz-tax-zip").focus(); }
      refreshLive(); return;
    } else if (t.id === "qz-tax-zip") { clearTimeout(taxTimer); lookupTax(); return; }
    else if (t.id === "qz-tax-addr") { if (details.tax.zip) lookupTax(); else save(); return; }
    else return;
    const err = $("[data-pb-choose]"); if (err) err.remove();
    refreshLive();
    if (advance && Date.now() - pointerAt < 900) setTimeout(() => go(1), reduce ? 0 : 220); // only after a click or tap, never on arrow keys
  });

  let taxTimer = null;
  root.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.dataset.detail) { details[t.dataset.detail] = t.value; if (t.getAttribute("aria-invalid") === "true" && t.value.trim()) setErr(t, ""); refreshLive(); }
    else if (t.dataset.contact) { contact[t.dataset.contact] = t.value; if (t.getAttribute("aria-invalid") === "true" && t.value.trim()) setErr(t, ""); save(); }
    else if (t.id === "qz-tax-zip") {
      details.tax.zip = t.value;
      clearTimeout(taxTimer);
      if (/^\d{5}(-?\d{4})?$/.test(t.value.trim())) taxTimer = setTimeout(lookupTax, 250);
      else { clearRate(); setTaxStatus(""); refreshLive(); }
    } else if (t.id === "qz-tax-addr") details.tax.addr = t.value;
  });

  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-pb-close")) close();
    else if (b.hasAttribute("data-pb-back")) go(-1);
    else if (b.dataset.qtyStep) {
      const inp = $(`#qz-qty-${b.dataset.qty}`);
      setQty(b.dataset.qty, (state.qty[b.dataset.qty] || 0) + Number(b.dataset.qtyStep), Number(inp.max));
      rerenderKeepFocus();
      const same = document.activeElement;
      if (same && same.disabled) $(`#qz-qty-${b.dataset.qty}`).focus();
    } else if (b.dataset.qtySet !== undefined && b.dataset.qty) {
      setQty(b.dataset.qty, Number(b.dataset.qtySet), 999);
      rerenderKeepFocus();
    } else if (b.dataset.switchTier) {
      state.tier = b.dataset.switchTier; state = { ...state, ...P.normalize(state) };
      refreshLive();
    }
  });

  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    const f = $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), select, textarea, [tabindex="0"]').filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement.id === "qz-title")) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });

  root.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const list = questions();
    if (qid !== list[list.length - 1]) { go(1); return; }
    await send();
  });

  /* ---------- sales tax ---------- */
  function setTaxStatus(msg, bad = false) {
    const s = $("#qz-tax-status"), z = $("#qz-tax-zip");
    if (s) { s.textContent = msg; s.classList.toggle("is-error", bad); }
    if (z) z.setAttribute("aria-invalid", String(bad));
  }
  function clearRate() { Object.assign(details.tax, { rate: null, name: "", locationCode: "", period: "", zipOnly: false }); }
  let taxReq = 0;
  async function lookupTax() {
    const t = details.tax, zip = (t.zip || "").trim();
    clearRate();
    if (!/^\d{5}(-?\d{4})?$/.test(zip)) { setTaxStatus(zip ? "Enter a 5-digit ZIP code." : "Enter your business ZIP code to see the tax.", !!zip); refreshLive(); return; }
    const id = ++taxReq;
    setTaxStatus("Looking up the rate…");
    const url = new URL(cfg.tax.lookupUrl);
    url.search = new URLSearchParams({ output: "xml", addr: (t.addr || "").trim(), city: "", zip: zip.replace("-", "") }).toString();
    const ctrl = new AbortController();
    const kill = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, referrerPolicy: "no-referrer", credentials: "omit" });
      if (!res.ok) throw new Error(String(res.status));
      const r = P.parseRateXml(new DOMParser().parseFromString(await res.text(), "text/xml"));
      if (id !== taxReq) return;
      if (!r.ok || !P.withTax(est(), r.rate)) setTaxStatus("We couldn't find that ZIP code in Washington. Outside Washington? We'll confirm on your quote whether any sales tax applies.", true);
      else {
        Object.assign(t, { rate: r.rate, name: r.name, locationCode: r.locationCode, period: r.period, zipOnly: r.zipOnly || !(t.addr || "").trim() });
        setTaxStatus(`${P.pct(r.rate)} sales tax${r.name ? ` in ${title(r.name)}` : ""}${t.zipOnly ? " (from your ZIP code)" : ""}.`);
      }
    } catch {
      if (id !== taxReq) return;
      setTaxStatus("The tax rate lookup isn't answering right now. Your quote will include the tax.", true);
    } finally { clearTimeout(kill); }
    refreshLive();
  }

  /* ---------- send ---------- */
  async function send() {
    const errBox = $("[data-pb-error]");
    errBox.hidden = true;
    const e = est();
    const text = P.summaryText(e, taxDetails());
    const data = new FormData();
    const q = e.selection.qty;
    data.set("_subject", `Package request: ${contact.business} (${e.pkg.label})`);
    data.set("_gotcha", $("#qz-gotcha").value);
    ["business", "name", "email", "phone", "website", "timeline", "details"].forEach((k) => data.set(k, contact[k].trim()));
    data.set("project_type", cfg.projectTypes.find((t) => t.id === state.type).label);
    data.set("package", `${e.pkg.label}: ${money(e.pkg.setup)} setup + ${money(e.pkg.monthly)}/month${e.pkg.saved ? ` (holiday sale: ${Math.round(e.pkg.discount * 100)}% off the regular ${money(e.pkg.listSetup)} build price, saving ${money(e.pkg.saved)})` : ""}`);
    data.set("options_selected", e.chosen.length ? e.chosen.join("\n") : "None");
    data.set("quantities", state.type === "bot" ? "n/a" : `Extra pages: ${q.extraPages}; Copywriting: included; Interactive features: ${q.interactive}; Extra edit time: ${q.extraEditTime * 30} min/month`);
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

    const btn = $("[data-pb-next]");
    btn.disabled = true;
    try {
      await site.sendForm(data); // same Formspree delivery as the Contact page (js/main.js)
      try { sessionStorage.removeItem(STORE); } catch {}
      const first = contact.name.trim().split(" ")[0];
      $(".qz__body").innerHTML = `<div class="qz__q">${head("Request sent", `Thanks${first ? `, ${esc(first)}` : ""}. We'll reply to ${esc(contact.email)} with a written quote, usually with a few questions first. Nothing has been charged.`)}
        <p class="pb-sum__h" style="margin-top:1.75rem">A copy of what you sent</p><pre class="pb-preview">${esc(text)}</pre></div>`;
      $(".qz__foot").innerHTML = `<span></span><span></span><button class="btn" type="button" data-pb-done>Close</button>`;
      $(".qz__bar span").style.width = "100%";
      $(".qz__count").textContent = "Done";
      $("[data-pb-done]").addEventListener("click", () => { location.href = "client-work.html"; });
      $("#qz-title").focus();
      qid = "type"; picked = { type: false, tier: false };
    } catch (err) {
      errBox.hidden = false;
      if (err && err.code === "not-connected") errBox.innerHTML = `<strong>This form isn't connected yet, so nothing was sent.</strong> Please email <a href="mailto:${esc(site.business.email)}">${esc(site.business.email)}</a>.`;
      else errBox.textContent = `Nothing was sent. Please check your connection and try again, or email ${site.business.email}.`;
      errBox.focus();
      btn.disabled = false;
    }
  }

  /* ---------- landing page ---------- */
  function showResume() {
    const r = document.querySelector("[data-pb-resume]");
    if (!r) return;
    const started = picked.type && qid !== "type";
    r.hidden = !started;
    if (started) r.innerHTML = `You have an unfinished package. <button class="pb-linkbtn" type="button" data-pb-open>Pick up where you left off</button> or <button class="pb-linkbtn" type="button" data-pb-reset>start over</button>.`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-pb-open]")) { e.preventDefault(); open(); }
    else if (e.target.closest("[data-pb-reset]")) {
      try { sessionStorage.removeItem(STORE); } catch {}
      state = { type: "new", tier: "growth", add: {}, qty: {}, booking: { level: "none", maintain: false }, complexInteractive: false };
      details = { provider: "", providerData: "", tax: { on: false, zip: "", addr: "" } };
      contact = { business: "", name: "", email: "", phone: "", website: "", timeline: "", details: "" };
      picked = { type: false, tier: false }; qid = "type";
      state = { ...state, ...P.normalize(state) };
      open();
    }
  });

  showResume();
  if (params.has("start")) {
    if (params.get("type") || params.get("tier")) qid = params.get("tier") ? "pages" : state.type === "bot" ? "botInfo" : "tier";
    if (params.get("tier")) qid = "tier"; // show the package they picked, already selected
    history.replaceState(null, "", location.pathname);
    open();
  }
})();
