/* =========================================================================
   <site-header current="home|work|services|pricing|contact">  and  <site-footer>
   Rendered from js/config.js so details change in one place.
   Header: nav on the left, the HQ logo centred, Instagram, Contact and the
   package builder on the right. Phones: menu, centred logo, Instagram.
   ========================================================================= */

(function () {
  const site = window.SITE;
  const b = site.business;
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  site.esc = esc;

  // Instagram glyph (the official mark's shape, in the text colour)
  site.igIcon = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.1 0-3.5 0-4.7.1-1.1.1-1.7.2-2.1.4-.5.2-.9.4-1.3.8-.4.4-.6.8-.8 1.3-.2.4-.3 1-.4 2.1C2.6 9.9 2.6 10.3 2.6 12s0 2.1.1 3.3c.1 1.1.2 1.7.4 2.1.2.5.4.9.8 1.3.4.4.8.6 1.3.8.4.2 1 .3 2.1.4 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2.1-.4.5-.2.9-.4 1.3-.8.4-.4.6-.8.8-1.3.2-.4.3-1 .4-2.1.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.4-2.1-.2-.5-.4-.9-.8-1.3-.4-.4-.8-.6-1.3-.8-.4-.2-1-.3-2.1-.4C15.5 4 15.1 4 12 4Zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Zm0 8a3.1 3.1 0 1 0 0-6.2 3.1 3.1 0 0 0 0 6.2Zm6.2-8.2a1.15 1.15 0 1 1-2.3 0 1.15 1.15 0 0 1 2.3 0Z"/></svg>`;

  const logo = (onDark) => {
    const src = site.logo && (onDark ? site.logo.srcOnDark || site.logo.src : site.logo.src);
    return src
      ? `<img src="${esc(src)}" alt="${esc(site.logo.alt || b.name)}" width="${Math.round((site.logo.height || 34) * 198 / 109)}" height="${site.logo.height || 34}" />`
      : `<span class="h3">${esc(b.name)}</span>`;
  };
  const ig = (withText) => b.instagramUrl
    ? `<a class="ig" href="${esc(b.instagramUrl)}" target="_blank" rel="noopener">${site.igIcon}<span class="${withText ? "" : "visually-hidden"}">${withText ? esc(b.instagramHandle) : `HQ Agency on Instagram (${esc(b.instagramHandle)})`}</span><span class="visually-hidden"> (opens in a new tab)</span></a>`
    : "";
  /* ---------- Holiday mode (SITE.holidayMode in js/config.js) ---------- */
  const H = site.holidayMode && site.holiday;
  // A six-armed snowflake, drawn on a 24-unit grid, in the text colour.
  site.flake = `<svg class="flake" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square">${[0, 60, 120].map((r) => `<g transform="rotate(${r} 12 12)"><path d="M12 1.5v21"/><path d="M8.6 3.6 12 6.4l3.4-2.8M8.6 20.4 12 17.6l3.4 2.8"/></g>`).join("")}</g><rect x="10.4" y="10.4" width="3.2" height="3.2" transform="rotate(45 12 12)" fill="currentColor"/></svg>`;
  // Santa hat for the header logo: brand orange with white trim, no red or green.
  const hat = `<svg class="hat" viewBox="0 0 48 40" aria-hidden="true" focusable="false">
    <path d="M7 29C9 17 17 6.5 30 5.5c6.6-.5 11 3.4 11.6 9.7.2 2.6-.4 5-1.7 6.8-.6-4.4-3.4-7.3-7.1-7.1-3.3.2-4.6 3.5-2.6 8.1L33 29Z" fill="#ff5b23"/>
    <path d="M30 5.5c6.6-.5 11 3.4 11.6 9.7.2 2.6-.4 5-1.7 6.8-.6-4.4-3.4-7.3-7.1-7.1-1.6.1-2.7.9-3.2 2.2-1-5.3 0-9.6.4-11.6Z" fill="#d8431a"/>
    <rect x="4" y="27" width="32" height="9" rx="4.5" fill="#fffdf8" stroke="#b9b7b2" stroke-width="1"/>
    <circle cx="40.5" cy="22.5" r="5.5" fill="#fffdf8" stroke="#b9b7b2" stroke-width="1"/>
    <circle cx="39" cy="21" r="1.4" fill="#ffffff"/>
  </svg>`;
  function promoBanner() {
    const one = `<span class="promo__item"><span>${esc(H.banner)}</span>${site.flake}</span>`;
    const group = `<span class="promo__group">${one.repeat(4)}</span>`;
    const el = document.createElement("div");
    el.className = "promo";
    el.innerHTML = `
      <a class="promo__link" href="${esc(H.bannerHref)}">
        <span class="visually-hidden">${esc(H.bannerLabel)}</span>
        <span class="promo__view" aria-hidden="true"><span class="promo__track">${group}${group}</span></span>
      </a>
      <button class="promo__pause" type="button" aria-pressed="false" aria-label="Pause holiday animations">
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/><path class="i-play" d="M5 3l8 5-8 5z" fill="currentColor"/></svg>
      </button>`;
    // One control stops every holiday animation (banner, snow, lights, hero snowflake),
    // remembered across pages for this visit.
    const btn = el.querySelector(".promo__pause");
    const set = (paused) => {
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? "Play holiday animations" : "Pause holiday animations");
      el.classList.toggle("is-paused", paused);
      document.documentElement.classList.toggle("holiday-paused", paused);
      document.dispatchEvent(new CustomEvent("holiday:pause", { detail: paused }));
    };
    let saved = false;
    try { saved = sessionStorage.getItem("hq-holiday-paused") === "1"; } catch {}
    set(saved);
    btn.addEventListener("click", () => {
      const paused = btn.getAttribute("aria-pressed") !== "true";
      try { sessionStorage.setItem("hq-holiday-paused", paused ? "1" : "0"); } catch {}
      set(paused);
    });
    return el;
  }

  const current = (el, key) => (el.getAttribute("current") === key ? ' aria-current="page"' : "");

  class SiteHeader extends HTMLElement {
    connectedCallback() {
      const navLinks = site.nav.map((n) => `<li><a class="hdr__link" href="${esc(n.href)}"${current(this, n.key)}>${esc(n.label)}</a></li>`).join("");
      const mobileLinks = [{ key: "home", label: "Home", href: "index.html" }, ...site.nav, { key: "contact", label: "Contact", href: "contact.html" }]
        .map((n) => `<li><a href="${esc(n.href)}"${current(this, n.key)}>${esc(n.label)}</a></li>`).join("");

      this.innerHTML = `
        <a class="skip-link" href="#main">Skip to content</a>
        <header class="hdr">
          <div class="wrap hdr__bar">
            <nav class="hdr__nav" aria-label="Main"><ul>${navLinks}</ul></nav>
            <a class="hdr__brand" href="index.html" aria-label="${esc(b.name)}, home">${H ? `<span class="hdr__logo">${logo(false)}${hat}</span>` : logo(false)}</a>
            <div class="hdr__end">
              ${ig(false)}
              <a class="hdr__link" href="contact.html"${current(this, "contact")}>Contact</a>
              <a class="btn btn--sm" href="${esc(site.builder.href)}">${esc(site.builder.label)}</a>
            </div>
            <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu">
              <span class="menu-btn__icon" aria-hidden="true"></span><span class="menu-btn__label">Menu</span>
            </button>
          </div>
        </header>
        <div class="mobile-menu" id="mobile-menu" hidden>
          <nav aria-label="Mobile"><ul class="mobile-menu__list">${mobileLinks}</ul></nav>
          <div class="mobile-menu__foot">
            <a class="btn" href="${esc(site.builder.href)}">${esc(site.builder.label)}</a>
            <div class="mobile-menu__contact">
              ${b.email ? `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>` : ""}
              ${ig(true)}
            </div>
          </div>
        </div>`;

      // Holiday banner sits above the header and scrolls away; the skip link stays first.
      if (H) {
        const skip = this.querySelector(".skip-link");
        const banner = promoBanner();
        this.before(skip, banner);
        const s = document.createElement("script");
        s.src = "js/holiday.js?v=20261223a"; s.defer = true;
        document.head.append(s);
      }

      const toggle = this.querySelector(".menu-btn");
      const menu = this.querySelector(".mobile-menu");
      const label = this.querySelector(".menu-btn__label");
      const setOpen = (open) => {
        toggle.setAttribute("aria-expanded", String(open));
        label.textContent = open ? "Close" : "Menu";
        menu.hidden = !open;
        if (open) menu.style.top = `${this.getBoundingClientRect().bottom}px`; // below the header, wherever the banner leaves it
        document.body.classList.toggle("menu-open", open);
      };
      toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); } });
      menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
      window.matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
    }
  }

  class SiteFooter extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `
        <footer class="site-footer dark">
          <div class="wrap site-footer__top">
            <div>
              <a class="site-footer__brand" href="index.html" aria-label="${esc(b.name)}, home">${logo(true)}</a>
              <p class="site-footer__blurb">Web design and development in ${esc(b.city)}, ${esc(b.state)}, for small businesses in the Tri-Cities and across Washington.</p>
            </div>
            <div>
              <h2>Site</h2>
              <ul><li><a href="index.html">Home</a></li>${site.nav.map((n) => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join("")}<li><a href="build-your-package.html">Build your package</a></li></ul>
            </div>
            <div>
              <h2>Local</h2>
              <ul><li><a href="web-design-tri-cities.html">Web design in the Tri-Cities</a></li><li><a href="web-design-tri-cities.html#areas">Kennewick, Richland and Pasco</a></li>${b.reviewUrl ? `<li><a href="${esc(b.reviewUrl)}" target="_blank" rel="noopener">Review us on Google<span class="visually-hidden"> (opens in a new tab)</span></a></li>` : ""}</ul>
            </div>
            <div>
              <h2>Contact</h2>
              <ul>
                <li><a href="contact.html">Start a project</a></li>
                ${b.email ? `<li><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>` : ""}
                ${b.instagramUrl ? `<li><a href="${esc(b.instagramUrl)}" target="_blank" rel="noopener">Instagram ${esc(b.instagramHandle)}<span class="visually-hidden"> (opens in a new tab)</span></a></li>` : ""}
              </ul>
            </div>
          </div>
          <div class="wrap site-footer__bottom">
            <span>&copy; ${new Date().getFullYear()} ${esc(b.name)} &middot; ${esc(b.city)}, ${esc(b.state)}</span>
            <a href="privacy.html">Privacy policy</a>
          </div>
          <div class="site-footer__word" aria-hidden="true"><svg viewBox="0 0 1000 128" focusable="false"><text x="500" y="139" text-anchor="middle" textLength="1000" lengthAdjust="spacingAndGlyphs" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="192" fill="currentColor">HQ AGENCY</text></svg></div>
        </footer>`;
    }
  }

  customElements.define("site-header", SiteHeader);
  customElements.define("site-footer", SiteFooter);
})();
