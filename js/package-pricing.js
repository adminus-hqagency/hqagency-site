/* =========================================================================
   PACKAGE BUILDER PRICING (build-your-package.html)

   Base prices are NOT set here. Packages, refresh prices and the AI help
   bot come from SITE.pricing in js/config.js, the same numbers as the
   Pricing page, so the two can never disagree.

   HQ_PACKAGE_PRICING holds the builder's structure (options, what each
   package already includes, booking levels) and approvedPrices: the
   add-on prices HQ has approved for the public page. Any option without
   an approved price is still selectable, but shows "Priced in your
   written quote" and stays out of the totals.

   To publish an add-on price, add it to approvedPrices, e.g.
     extraPages: { setup: 175 },                       // per page
     extraEditTime: { monthly: 75 },                   // per 30 minutes
     "booking:widget": { setup: 300, optionalMonthly: 25 },
     "booking:hosted": { setupRange: [500, 900], optionalMonthlyRange: [25, 50] },
     "booking:sync": { startsAt: { setup: 3000, monthly: 150 } },
     interactive: { setupRange: [350, 900] },          // per feature
   This file is public: never put unapproved prices, splits, reserves or
   margins in it. Calculations: HQPackage.estimate(). The tests live
   outside the published site (../package-builder-private/).
   ========================================================================= */

(function (root) {
  "use strict";

  const HQ_PACKAGE_PRICING = {
    minimumMonths: 6,

    projectTypes: [
      { id: "new", label: "New website", blurb: "Designed and built from scratch around your business." },
      { id: "refresh", label: "Refresh an existing website", blurb: "Keep your domain, content and page addresses. Rebuild the design, speed and phone experience." },
      { id: "bot", label: "AI help bot for an existing website", blurb: "A chat assistant on the website you already have, including ones we didn't build." },
    ],

    // Facts about each package that the builder needs (not prices).
    tierFacts: {
      launch: { pages: 3, editMinutes: 15, interactiveIncluded: 0 },
      growth: { pages: 6, editMinutes: 30, interactiveIncluded: 0 },
      pro: { pages: 10, editMinutes: 60, interactiveIncluded: 1 },
    },

    // Approved add-on prices for the public page (approved Dec 8, 2026). Remove an entry
    // to show "Priced in your quote" instead. AI help bot: from SITE.pricing.aiAddon.
    approvedPrices: {
      extraPages: { setup: 175 },                 // per page
      gallery: { setup: 200 },                    // Launch only; included in Growth and Pro + AI
      basicBrandKit: { setup: 250 },              // Launch only
      fullBrandKit: { setup: 600 },               // Launch (plus the basic kit) or Growth
      localSeo: { setup: 250 },                   // Launch only
      analytics: { setup: 100 },                  // Launch only
      extraEditTime: { monthly: 75 },             // per extra 30 minutes a month
      interactive: { setupRange: [350, 900] },    // per feature, no outside data
      "booking:link": { setup: 100 },             // Launch only
      "booking:widget": { setup: 300, optionalMonthly: 25 },
      "booking:hosted": { setupRange: [500, 900], optionalMonthlyRange: [25, 50] },
      "booking:leads": { setupRange: [750, 1500], monthlyRange: [50, 100] },
      "booking:api": { setupRange: [1500, 2500], monthlyRange: [100, 150] },
      "booking:sync": { startsAt: { setup: 3000, monthly: 150 } },
    },

    options: {
      extraPages:    { kind: "qty", label: "Extra standard pages", unit: "page", max: 20 },
      gallery:       { kind: "toggle", label: "Gallery or portfolio", includedIn: ["growth", "pro"] },
      basicBrandKit: { kind: "toggle", label: "Basic brand kit", detail: "Logo cleanup, icons and a share image.", includedIn: ["growth", "pro"] },
      fullBrandKit:  { kind: "toggle", label: "Full brand kit upgrade", detail: "An upgrade from the basic kit: a fuller set of brand files and guidelines.", includedIn: ["pro"], requires: "basicBrandKit" },
      localSeo:      { kind: "toggle", label: "Local SEO and Google Business Profile setup", includedIn: ["growth", "pro"] },
      analytics:     { kind: "toggle", label: "Visitor stats (analytics)", includedIn: ["growth", "pro"] },
      aiBot:         { kind: "toggle", label: "AI help bot", detail: "Answers your customers from facts you approve.", includedIn: ["pro"], sitePrice: "aiAddon" },
      extraEditTime: { kind: "qty", label: "Extra edit time", unit: "30 minutes a month", max: 8 },
    },

    interactive: {
      label: "Interactive feature",
      detail: "A calculator, estimator, menu or finder that doesn't pull data from another service.",
      max: 5,
      complexLabel: "Something more complex: it uses outside data, customer accounts or payments",
    },

    // One booking workflow per quote: levels are mutually exclusive.
    booking: {
      levels: [
        { id: "none", label: "No booking or outside connection", plain: "Visitors call, email or use your contact form." },
        { id: "link", label: "Simple link", plain: "A button that opens your existing booking or ordering page. No provider account setup or data sync.", includedIn: ["growth", "pro"] },
        { id: "widget", label: "Embedded booking widget", plain: "Your provider's booking calendar shown right on your site, using the embed code your provider gives you.", maintainLabel: "HQ maintains the widget" },
        { id: "hosted", label: "Set up a hosted booking provider", plain: "We configure your account with a provider such as Calendly or Square (services, times, staff, reminders) and connect it to your site.", maintainLabel: "HQ maintains the configuration", estimate: true },
        { id: "leads", label: "Send website leads to another system", plain: "Form submissions from your site go straight into Jobber, a CRM or a similar tool, so nobody retypes them.", needsData: true, apiDependent: true, estimate: true },
        { id: "api", label: "Authenticated one-way API connection", plain: "Your site sends information to the provider through its API with a secure login, for example creating a client or request in Jobber. Information moves one way only.", needsData: true, apiDependent: true, estimate: true },
        { id: "sync", label: "Two-way availability, booking or status sync", plain: "Your site and the provider keep each other up to date in both directions: live availability, bookings or job status.", needsData: true, apiDependent: true, custom: true },
      ],
    },

    separateFees: ["Domain registration and renewals", "Paid third-party tools, such as business email"],
    taxNote: "Prices don't include sales tax. Any sales tax is added on your invoice.",
    // Estimated sales tax (optional, shown when the visitor switches it on). The rate is looked up
    // live from the Washington Department of Revenue by business address; nothing here is a rate.
    tax: {
      lookupUrl: "https://webgis.dor.wa.gov/webapi/AddressRates.aspx",
      maxRate: 0.2, // sanity check on what comes back
    },
  };

  /* ---------- helpers ---------- */
  const int = (v, min, max) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min;
  };
  // Whole dollars as "$499"; holiday prices with cents as "$374.25".
  const money = (n) => { const v = Math.round(Number(n) * 100) / 100; return "$" + v.toLocaleString("en-US", Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  const range = (lo, hi) => (lo === hi ? money(lo) : `${money(lo)}–${money(hi)}`);
  const cents = (n) => Math.round(Number((n * 100).toFixed(6))) / 100; // toFixed strips float noise so 20.025 rounds to 20.03
  const money2 = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const range2 = (lo, hi) => (lo === hi ? money2(lo) : `${money2(lo)}–${money2(hi)}`);
  const pct = (r) => `${(Math.round(r * 10000) / 100).toString()}%`;
  const sitePricing = () => (root.SITE && root.SITE.pricing) || null;
  /** The holiday discount in force: opts.holiday wins (tests), else SITE.holidayMode. */
  const holidayOf = (opts) => {
    if (opts && opts.holiday !== undefined) return opts.holiday && opts.holiday.discount ? opts.holiday : null;
    const S = root.SITE;
    return S && S.holidayMode && S.holiday && S.holiday.discount ? S.holiday : null;
  };
  /** Sale price for a one-time build price (cents), or the price itself with no sale. */
  function salePrice(n, opts) { const h = holidayOf(opts); return h ? cents(n * (1 - h.discount)) : n; }
  /** Sale price for an add-on's one-time setup price (holiday.addOns), else the price itself. */
  function addOnSale(n, opts) { const h = holidayOf(opts); return h && h.addOns ? cents(n * (1 - h.discount)) : n; }

  /** Packages, refresh and bot prices, read from SITE.pricing (js/config.js). */
  function base(sp, cfg = HQ_PACKAGE_PRICING) {
    sp = sp || sitePricing();
    if (!sp) throw new Error("SITE.pricing is missing: load js/config.js first.");
    const tiers = {};
    const order = [];
    sp.tiers.forEach((t) => {
      const r = (sp.refresh || []).find((x) => x.tier === t.name);
      tiers[t.id] = {
        id: t.id, name: t.name, bestFor: t.bestFor, featured: !!t.featured, includes: t.features.slice(),
        new: { setup: t.build, monthly: t.monthly },
        refresh: r ? { setup: r.build, monthly: r.monthly } : null,
        ...(cfg.tierFacts[t.id] || { pages: 0, editMinutes: 0, interactiveIncluded: 0 }),
      };
      order.push(t.id);
    });
    const a = sp.aiAddon;
    const bot = { name: "AI help bot", setup: a.setup, monthly: a.monthly, chats: a.chats, includes: [...a.features, `Up to ${a.chats.toLocaleString("en-US")} chats a month`] };
    return { tiers, order, bot };
  }

  /** The approved public price for an option or booking level, or null. */
  function priceOf(key, cfg, sp) {
    const o = cfg.options[key];
    if (o && o.sitePrice) { const p = sp[o.sitePrice]; return p ? { setup: p.setup, monthly: p.monthly } : null; }
    return cfg.approvedPrices[key] || null;
  }

  /** Fill in defaults and drop anything invalid, so estimate() can trust it. */
  function normalize(sel, opts = {}) {
    const cfg = opts.config || HQ_PACKAGE_PRICING;
    const b = base(opts.sitePricing, cfg);
    sel = sel || {};
    const type = cfg.projectTypes.some((t) => t.id === sel.type) ? sel.type : "new";
    const tier = b.order.includes(sel.tier) ? sel.tier : (b.order.includes("growth") ? "growth" : b.order[0]);
    const add = {};
    Object.entries(cfg.options).forEach(([id, o]) => { if (o.kind === "toggle") add[id] = !!(sel.add && sel.add[id]); });
    Object.entries(cfg.options).forEach(([id, o]) => { if (o.requires && add[id]) add[o.requires] = true; });
    const q = sel.qty || {};
    const extraPages = int(q.extraPages, 0, cfg.options.extraPages.max);
    const pages = b.tiers[tier].pages + extraPages;
    const qty = {
      extraPages,
      extraEditTime: int(q.extraEditTime, 0, cfg.options.extraEditTime.max),
      interactive: int(q.interactive, 0, cfg.interactive.max),
    };
    const ids = cfg.booking.levels.map((l) => l.id);
    const bk = sel.booking || {};
    const level = ids.includes(bk.level) ? bk.level : "none";
    const lvl = cfg.booking.levels.find((l) => l.id === level);
    const booking = { level, maintain: !!(bk.maintain && lvl.maintainLabel) };
    return { type, tier, add, qty, booking, complexInteractive: !!sel.complexInteractive };
  }

  /**
   * The whole estimate.
   *   lines   exact, approved prices
   *   ranges  approved estimated ranges (never folded into an exact total)
   *   quoted  chosen, but no approved public price: priced in the written quote
   *   custom  needs a scope review (two-way sync, complex features)
   */
  function estimate(selection, opts = {}) {
    const cfg = opts.config || HQ_PACKAGE_PRICING;
    const sp = opts.sitePricing || sitePricing();
    const b = base(sp, cfg);
    const s = normalize(selection, { config: cfg, sitePricing: sp });
    const lines = [], ranges = [], quoted = [], custom = [];
    const chosen = []; // every selected option and quantity, priced or not
    let included = [];
    let pkg;
    // Holiday sale: one-time prices only (build fee, and add-on setup when holiday.addOns is on).
    const h = holidayOf(opts);
    const addOff = (n) => (h && h.addOns ? cents(n * (1 - h.discount)) : n);

    if (s.type === "bot") {
      pkg = { label: `${b.bot.name} for an existing website`, setup: b.bot.setup, monthly: b.bot.monthly };
      included = b.bot.includes.slice();
    } else {
      const t = b.tiers[s.tier];
      const p = t[s.type] || t.new;
      pkg = { label: `${t.name}${s.type === "refresh" ? " refresh" : " website"}`, setup: p.setup, monthly: p.monthly, tier: s.tier, pages: t.pages };
      // Holiday sale: off the build price. Monthly fees and the stand-alone bot stay as they are.
      if (h) { pkg.listSetup = p.setup; pkg.setup = cents(p.setup * (1 - h.discount)); pkg.saved = cents(p.setup - pkg.setup); pkg.discount = h.discount; }
      included = t.includes.slice();
      const isIncl = (x) => (x.includedIn || []).includes(s.tier);

      // Add one priced item. n = quantity (prices are per unit).
      const addItem = (id, label, price, n = 1) => {
        if (!price) { quoted.push({ id, label }); return; }
        if (price.setupRange || price.monthlyRange) {
          const [sl, sh] = price.setupRange || [price.setup || 0, price.setup || 0];
          const [ml, mh] = price.monthlyRange || [price.monthly || 0, price.monthly || 0];
          const r = { id, label, setupLo: addOff(sl * n), setupHi: addOff(sh * n), monthlyLo: ml * n, monthlyHi: mh * n };
          if (r.setupHi !== sh * n) { r.listSetupLo = sl * n; r.listSetupHi = sh * n; }
          ranges.push(r);
        } else {
          const l = { id, label, setup: addOff((price.setup || 0) * n), monthly: (price.monthly || 0) * n };
          if (l.setup !== (price.setup || 0) * n) l.listSetup = (price.setup || 0) * n;
          lines.push(l);
        }
      };

      const o = cfg.options;
      if (s.qty.extraPages) { const l = `${o.extraPages.label} × ${s.qty.extraPages}`; chosen.push(l); addItem("extraPages", l, priceOf("extraPages", cfg, sp), s.qty.extraPages); }

      Object.entries(o).forEach(([id, x]) => {
        if (x.kind !== "toggle" || !s.add[id]) return;
        if (isIncl(x)) { chosen.push(`${x.label} (included)`); return; }
        chosen.push(x.label);
        addItem(id, x.label, priceOf(id, cfg, sp));
      });

      const inc = t.interactiveIncluded || 0;
      if (inc) included.push(`${inc} standard interactive feature`);
      if (s.qty.interactive) {
        const n = s.qty.interactive;
        const l = `${inc ? "Extra " : ""}${cfg.interactive.label.toLowerCase()}${n > 1 ? "s" : ""} × ${n}`;
        chosen.push(l);
        addItem("interactive", l, priceOf("interactive", cfg, sp), n);
      }
      if (s.complexInteractive) { chosen.push("Complex interactive feature"); custom.push({ id: "complexInteractive", label: "Complex interactive feature" }); }

      const lvl = cfg.booking.levels.find((l) => l.id === s.booking.level);
      if (lvl.id !== "none") {
        const key = `booking:${lvl.id}`;
        const price = cfg.approvedPrices[key] || null;
        chosen.push(`Booking: ${lvl.label}${s.booking.maintain ? `, ${lvl.maintainLabel}` : ""}`);
        if (isIncl(lvl)) {
          included.push(`${lvl.label}: one existing booking or ordering provider`);
        } else if (lvl.custom) {
          const c = { id: lvl.id, label: lvl.label };
          if (price && price.startsAt) { c.startsSetup = price.startsAt.setup; c.startsMonthly = price.startsAt.monthly; }
          custom.push(c);
        } else {
          addItem(lvl.id, lvl.label, price && { setup: price.setup, setupRange: price.setupRange, monthly: price.monthly, monthlyRange: price.monthlyRange });
        }
        if (s.booking.maintain && !isIncl(lvl) && !lvl.custom) {
          const m = price && (price.optionalMonthlyRange ? { monthlyRange: price.optionalMonthlyRange } : price.optionalMonthly ? { monthly: price.optionalMonthly } : null);
          addItem(`${lvl.id}Maintain`, lvl.maintainLabel, m);
        }
      }

      if (s.qty.extraEditTime) {
        const l = `${o.extraEditTime.label}: ${s.qty.extraEditTime * 30} more minutes a month`;
        chosen.push(l);
        addItem("extraEditTime", l, priceOf("extraEditTime", cfg, sp), s.qty.extraEditTime);
      }
    }

    const sum = (arr, k) => arr.reduce((a, x) => a + (x[k] || 0), 0);
    const fixed = { setup: cents(pkg.setup + sum(lines, "setup")), monthly: cents(pkg.monthly + sum(lines, "monthly")) };
    const total = {
      setupLo: cents(fixed.setup + sum(ranges, "setupLo")), setupHi: cents(fixed.setup + sum(ranges, "setupHi")),
      monthlyLo: cents(fixed.monthly + sum(ranges, "monthlyLo")), monthlyHi: cents(fixed.monthly + sum(ranges, "monthlyHi")),
    };
    const lvl = cfg.booking.levels.find((l) => l.id === s.booking.level);
    const bookingOn = s.type !== "bot" && s.booking.level !== "none";
    const addOnSaved = cents(lines.reduce((a, l) => a + (l.listSetup ? l.listSetup - l.setup : 0), 0));
    return {
      addOnSaved,
      selection: s, pkg, included, lines, ranges, quoted, custom, chosen, fixed, total,
      isExact: !ranges.length && !quoted.length && !custom.length,
      needsScope: ranges.length > 0 || custom.length > 0,
      needsProvider: bookingOn,
      needsDataDescription: bookingOn && !!lvl.needsData,
      apiDependent: bookingOn && !!lvl.apiDependent,
    };
  }

  /**
   * Estimated sales tax on everything priced so far (exact items and ranges).
   * rate: a decimal such as 0.088. Returns null for a missing or unbelievable rate.
   * Items still to be priced in the quote are not taxed here; the invoice is final.
   */
  function withTax(est, rate, cfg = HQ_PACKAGE_PRICING) {
    if (rate === null || rate === undefined || rate === "") return null;
    const r = Number(rate);
    if (!Number.isFinite(r) || r < 0 || r >= cfg.tax.maxRate) return null;
    const t = est.total;
    const tax = (n) => cents(n * r);
    const out = {
      rate: r,
      setupTaxLo: tax(t.setupLo), setupTaxHi: tax(t.setupHi),
      monthlyTaxLo: tax(t.monthlyLo), monthlyTaxHi: tax(t.monthlyHi),
    };
    out.setupLo = cents(t.setupLo + out.setupTaxLo); out.setupHi = cents(t.setupHi + out.setupTaxHi);
    out.monthlyLo = cents(t.monthlyLo + out.monthlyTaxLo); out.monthlyHi = cents(t.monthlyHi + out.monthlyTaxHi);
    return out;
  }

  /** Read the Washington DOR rate lookup's XML reply into a plain object. */
  function parseRateXml(doc) {
    const r = doc && doc.querySelector && doc.querySelector("response");
    if (!r) return { ok: false, code: -1 };
    const code = Number(r.getAttribute("code"));
    const rate = parseFloat(r.getAttribute("rate"));
    const named = doc.querySelector("rate");
    const line = doc.querySelector("addressline");
    const ok = code >= 0 && code <= 5 && Number.isFinite(rate) && rate > 0;
    return {
      ok, code, rate,
      exact: code === 0,
      zipOnly: code === 5,
      name: named ? named.getAttribute("name") : "",
      locationCode: r.getAttribute("loccode") || "",
      period: line ? line.getAttribute("period") : "",
    };
  }

  /** Readable summary for the lead email (and the review step). */
  function summaryText(est, details, opts = {}) {
    const cfg = opts.config || HQ_PACKAGE_PRICING;
    const s = est.selection;
    const d = details || {};
    const out = [];
    out.push(`PROJECT: ${cfg.projectTypes.find((t) => t.id === s.type).label}`);
    out.push(`PACKAGE: ${est.pkg.label}: ${money(est.pkg.setup)} setup + ${money(est.pkg.monthly)}/month`);
    if (est.pkg.saved) out.push(`HOLIDAY PRICING: build fee ${money(est.pkg.setup)}, normally ${money(est.pkg.listSetup)} (${money(est.pkg.saved)} less). Monthly plan unchanged.`); // plain wording: promo phrasing gets flagged as spam by Formspree
    if (est.addOnSaved) out.push(`HOLIDAY PRICING ON ADD-ONS: fixed-price add-on setup fees are ${money(est.addOnSaved)} less in total. Monthly add-on fees unchanged.`);
    out.push("", "INCLUDED:", ...est.included.map((x) => `- ${x}`));
    out.push("", "OPTIONS AND QUANTITIES CHOSEN:", ...(est.chosen.length ? est.chosen.map((x) => `- ${x}`) : ["- None"]));
    if (est.lines.length) {
      out.push("", "ADDED (fixed price):");
      est.lines.forEach((l) => out.push(`- ${l.label}: ${[l.setup ? `${money(l.setup)} setup` : "", l.monthly ? `${money(l.monthly)}/month` : ""].filter(Boolean).join(" + ")}`));
    }
    if (est.ranges.length) {
      out.push("", "ESTIMATED (subject to scope confirmation):");
      est.ranges.forEach((r) => out.push(`- ${r.label}: ${range(r.setupLo, r.setupHi)} setup${r.monthlyHi ? ` + ${range(r.monthlyLo, r.monthlyHi)}/month` : ""}`));
    }
    if (est.quoted.length) {
      out.push("", "TO PRICE IN THE WRITTEN QUOTE (no public price yet):", ...est.quoted.map((q) => `- ${q.label}`));
    }
    if (est.custom.length) {
      out.push("", "CUSTOM QUOTE (scope review needed):");
      est.custom.forEach((c) => out.push(`- ${c.label}${c.startsSetup ? `: starts around ${money(c.startsSetup)} setup + ${money(c.startsMonthly)}/month` : ""}`));
    }
    out.push("", `PRICED SO FAR: ${money(est.fixed.setup)} setup + ${money(est.fixed.monthly)}/month`);
    if (est.ranges.length) out.push(`WITH ESTIMATES: ${range(est.total.setupLo, est.total.setupHi)} setup + ${range(est.total.monthlyLo, est.total.monthlyHi)}/month`);
    if (est.quoted.length || est.custom.length) out.push("Plus the items still to be priced above.");
    if (est.needsProvider) {
      out.push("", `PROVIDER: ${d.provider || "(not given)"}`);
      if (d.providerData) out.push(`WHAT MOVES BETWEEN SYSTEMS: ${d.providerData}`);
      out.push("Provider subscription and usage fees are paid to the provider and are separate from HQ Agency's fees.");
      if (est.apiDependent) out.push(`Depends on ${d.provider || "the provider"} and the client's plan supporting this connection. HQ checks before quoting.`);
    }
    const tx = d.tax && d.tax.rate ? withTax(est, d.tax.rate, cfg) : null;
    if (tx) {
      const where = [d.tax.name ? d.tax.name.replace(/\b\w+/g, (w) => w[0] + w.slice(1).toLowerCase()) : "", d.tax.locationCode ? `location code ${d.tax.locationCode}` : "", d.tax.period].filter(Boolean).join(", ");
      out.push("", `ESTIMATED SALES TAX at ${pct(tx.rate)} (${where}${d.tax.zipOnly ? "; matched by ZIP only, check the address" : ""}):`);
      out.push(`- On setup: ${range2(tx.setupTaxLo, tx.setupTaxHi)}. Setup with tax: ${range2(tx.setupLo, tx.setupHi)}`);
      out.push(`- On monthly: ${range2(tx.monthlyTaxLo, tx.monthlyTaxHi)}/month. Monthly with tax: ${range2(tx.monthlyLo, tx.monthlyHi)}/month`);
      if (d.tax.zip) out.push(`- Tax address given: ${[d.tax.city, d.tax.zip].filter(Boolean).join(" ")}`);
    } else {
      out.push("", "SALES TAX: not estimated by the visitor.");
    }
    out.push("", `Monthly plans run at least ${cfg.minimumMonths} months, then month to month. Third-party fees are separate. ${cfg.taxNote}`);
    return out.join("\n");
  }

  const api = { HQ_PACKAGE_PRICING, base, priceOf, normalize, estimate, salePrice, addOnSale, holidayOf, withTax, parseRateXml, summaryText, money, range, money2, range2, pct };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.HQPackage = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
