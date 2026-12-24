/* =========================================================================
   SITE CONTENT: HQ Agency
   Business details, nav, services and work items live here; the header,
   footer, service lists and work grids are all rendered from it.
   Empty values are hidden on the site. Never ship invented facts
   (see OWNER-CHECKLIST.md for the blanks still to fill).
   ========================================================================= */

window.SITE = {
  // HOLIDAY MODE: the one switch. false turns off the sliding banner, the hero tag, snow,
  // the Santa hat, the footer lights and every holiday discount. Prices below never change:
  // sale prices are worked out from them, so the regular prices come back on their own.
  holidayMode: true,
  holiday: {
    discount: 0.25,                 // 25% off one-time website build prices (new and refresh)
    addOns: true,                   // ...and off add-on setup prices in the package builder
    badge: "25% OFF",
    banner: "Holiday sale \u2014 25% off all build prices! \u2014 Build your package \u2192",
    bannerLabel: "Holiday sale: 25% off all website build prices. See pricing",
    bannerHref: "pricing.html",
    heroTag: "Holiday special \u00b7 Save 25% on your website",
    // Not discounted: monthly fees (plans and add-ons) and the stand-alone AI help bot.
  },

  business: {
    name: "HQ Agency",
    wordmark: ["HQ", "Agency"],
    tagline: "New websites, refreshes and AI help bots for small businesses.",
    city: "Kennewick",
    state: "WA",
    stateLong: "Washington",
    region: "Tri-Cities",
    serviceArea: "the Tri-Cities and all of Washington",
    phoneDisplay: "",    // e.g. "(509) 555-0100"
    phoneHref: "",       // e.g. "+15095550100"
    email: "admin@hqagencys.com",   // public contact, also used for privacy requests (privacy.html)
    instagramUrl: "https://www.instagram.com/hqwebdesignagency/",
    instagramHandle: "@hqwebdesignagency",
    reviewUrl: "https://g.page/r/CZ8ZE80sVzPuEBM/review",
  },

  logo: {
    src: "assets/brand/hq-logo-black.svg?v=20261223a",          // from brand-identity/svg
    srcOnDark: "assets/brand/hq-logo-white.svg?v=20261223a",
    alt: "HQ Agency",
    height: 34,
  },

  cta: { label: "Start a project", href: "contact.html" },
  builder: { label: "Build your package", href: "build-your-package.html?start=1" },

  // Left of the centred logo. Contact and the builder sit on the right (js/components.js).
  nav: [
    { key: "work", label: "Client work", href: "client-work.html" },
    { key: "services", label: "Services", href: "services.html" },
    { key: "pricing", label: "Pricing", href: "pricing.html" },
  ],

  // Where the contact form sends messages:
  //   "netlify"                        = Netlify Forms (site must be hosted on Netlify)
  //   "https://formspree.io/f/xxxxxx"  = Formspree or another form service
  //   ""                               = not connected (the form says nothing was sent)
  form: { endpoint: "https://formspree.io/f/mgakrgeb" },

  // AI help bot: runs from the help-bot template (client "hq-agency"); the chat window is
  // loaded from the Worker by a script tag on each page. "" here hides the "Try ours" link.
  helpBot: { endpoint: "https://hq-help-bot.hq-help-bot.workers.dev/chat" },

  services: [
    {
      id: "new-website",
      title: "New website",
      summary: "Designed and built from scratch around your business and what you want visitors to do.",
      description: "We start with a short brief about your business, your customers and the one action that matters most: call, book, visit or buy. Then we design a look from your own name, logo and trade, and build the pages: home, services, about and contact, plus anything else you need. Every site is built for phones first, with a contact form that reaches you.",
      fitFor: ["New businesses", "Businesses running on a social page alone", "Rebrands", "Sites stuck on an old template"],
      image: "assets/work/ideal-lawncare-services-desktop.jpg",
      imageAlt: "The Services page of the Ideal Lawncare website we built.",
    },
    {
      id: "website-refresh",
      title: "Website refresh",
      summary: "Keep your content and web address. Rebuild the design, speed and phone experience.",
      description: "A refresh keeps what already works: your domain, your content and the page addresses people and search engines know. We redesign the look, speed up the pages, make it work properly on phones, and put calling, booking or contacting you one tap away. Existing booking, payment and ordering tools get linked in, not replaced.",
      fitFor: ["Sites that look dated", "Slow or clunky pages", "Sites that break on phones", "Contact details that are hard to find"],
      image: "assets/work/pyn-visuals-services-desktop.jpg",
      imageAlt: "The Services page of the Pyn Visuals website we built.",
    },
    {
      id: "ai-help-bot",
      title: "AI help bot",
      summary: "A chat assistant on your website that answers customers' questions day and night, from facts you approve.",
      description: "We set it up from your own facts: services, prices, hours, service area and policies. It answers in plain language, sends people to your contact form or phone when it doesn't know, and never makes up prices or promises. It matches your brand, works on any website, including ones we didn't build, and we update its facts each month when your business changes. It's included in Pro + AI, or added to any site.",
      fitFor: ["Businesses that answer the same questions every day", "Owners who can't pick up the phone on the job", "Sites with lots of services or prices", "After-hours visitors"],
      image: "assets/work/hq-help-bot-desktop.jpg",
      imageAlt: "The HQ Agency website with its AI help bot open, greeting the visitor and suggesting three questions.",
    },
  ],

  // Pricing (pricing.html, contact form "Plan" field, help bot facts).
  // Change prices here only. Every project is still confirmed in a written quote.
  pricing: {
    tiers: [
      {
        id: "launch", name: "Launch", build: 499, monthly: 50,
        bestFor: "New businesses that need to look legit fast.",
        features: ["Up to 3 pages", "Custom look from your brand", "Phone-friendly site and contact form", "Basic SEO (titles, Google-ready)", "Copywriting: we write your pages", "Hosting, security and upkeep", "15 minutes of edits a month"],
      },
      {
        id: "growth", name: "Growth", build: 1199, monthly: 125, featured: true,
        bestFor: "Established local businesses that want more customers.",
        features: ["Up to 6 pages", "Custom look plus a gallery or portfolio", "Copywriting: we write your pages", "Local SEO, including Google Business Profile setup", "Booking or ordering links", "Visitor stats (analytics)", "Basic brand kit: logo cleanup, icons, share image", "30 minutes of edits a month"],
      },
      {
        id: "pro", name: "Pro + AI", build: 2499, monthly: 200,
        bestFor: "Busy businesses that answer lots of questions.",
        features: ["Up to 10 pages", "Advanced design with interactive features", "Copywriting: we write your pages", "AI help bot included", "Everything in Growth, plus a quarterly report", "Full brand kit", "60 minutes of priority edits a month"],
      },
    ],
    compare: [
      { label: "Pages", values: ["Up to 3", "Up to 6", "Up to 10"] },
      { label: "Custom design from your brand", values: [true, true, true] },
      { label: "Copywriting: we write your pages", values: [true, true, true] },
      { label: "Phone-friendly site and contact form", values: [true, true, true] },
      { label: "Basic SEO", values: [true, true, true] },
      { label: "Gallery or portfolio", values: [false, true, true] },
      { label: "Local SEO (Google Business Profile)", values: [false, true, true] },
      { label: "Booking or ordering links", values: [false, true, true] },
      { label: "Visitor stats (analytics)", values: [false, true, "Yes, plus quarterly report"] },
      { label: "Brand kit", values: [false, "Basic", "Full"] },
      { label: "Interactive features (menus, estimators, finders)", values: [false, false, true] },
      { label: "AI help bot", values: ["Add-on", "Add-on", "Included"] },
      { label: "Hosting, security and upkeep", values: [true, true, true] },
      { label: "Edit time each month", values: ["15 min", "30 min", "60 min, priority"] },
    ],
    aiAddon: {
      setup: 249, monthly: 50, chats: 1000,
      features: ["A chat bubble on every page, styled to your brand", "Answers only from facts you approve: services, hours, area, policies", "Hands visitors to your contact form or phone when it doesn't know", "Monthly update of the bot's facts when your business changes"],
    },
    refresh: [
      { tier: "Launch", build: 349, monthly: 50 },
      { tier: "Growth", build: 799, monthly: 125 },
      { tier: "Pro + AI", build: 1699, monthly: 200 },
    ],
    extras: [
      "Domain registration and renewals",
      "Paid third-party tools, such as booking apps or business email",
      "Online stores and custom software",
      "Photography",
    ],
  },

  // Live websites: real, published sites. Each has its own preview page (<slug>.html),
  // built by js/preview.js. Screenshots: assets/work/<shot>-desktop.jpg and -phone.jpg.
  liveSites: [
    {
      slug: "pyn-visuals", title: "Pyn Visuals", url: "https://pynvisuals.com/", domain: "pynvisuals.com",
      trade: "Sports photo and video", where: "Kennewick, WA",
      pages: [
        { label: "Home", path: "", shot: "pyn-visuals" },
        { label: "Work", path: "portfolio.html", shot: "pyn-visuals-work" },
        { label: "Services", path: "services.html", shot: "pyn-visuals-services" },
        { label: "Booking", path: "contact.html", shot: "pyn-visuals-contact" },
      ],
    },
    {
      slug: "ideal-lawncare", title: "Ideal Lawncare", url: "https://ideal-lawncare.pages.dev/", domain: "ideal-lawncare.pages.dev",
      trade: "Lawn care", where: "Kennewick, Pasco and Richland, WA",
      pages: [
        { label: "Home", path: "", shot: "ideal-lawncare" },
        { label: "Book online", path: "book/", shot: "ideal-lawncare-book" },
        { label: "Services", path: "services/", shot: "ideal-lawncare-services" },
        { label: "Our work", path: "our-work/", shot: "ideal-lawncare-work" },
      ],
    },
    {
      // Hosted here, in platinum-av/, until it has its own web address (see README.md).
      slug: "platinum-av", title: "Platinum A.V.", url: "platinum-av/", domain: "hqagencys.com/platinum-av",
      trade: "Event sound, lighting and video", where: "Pasco, Kennewick and Richland, WA",
      pages: [
        { label: "Home", path: "", shot: "platinum-av" },
        { label: "Setup builder", path: "#build", shot: "platinum-av-build" },
        { label: "Services", path: "#services", shot: "platinum-av-services" },
      ],
    },
  ],
};

/* Holiday sale price for a one-time build price. With holidayMode off it returns the
   regular price, so nothing else needs to change when the sale ends. */
window.SITE.sale = function (build) {
  const h = window.SITE.holidayMode && window.SITE.holiday;
  const was = Number(build);
  if (!h || !h.discount) return { on: false, now: was, was, saved: 0 };
  const now = Math.round(was * (1 - h.discount) * 100) / 100;
  return { on: true, now, was, saved: Math.round((was - now) * 100) / 100, badge: h.badge };
};
if (window.SITE.holidayMode && typeof document !== "undefined") document.documentElement.classList.add("holiday");
