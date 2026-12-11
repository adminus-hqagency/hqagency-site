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
            <a class="hdr__brand" href="index.html" aria-label="${esc(b.name)}, home">${logo(false)}</a>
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

      const toggle = this.querySelector(".menu-btn");
      const menu = this.querySelector(".mobile-menu");
      const label = this.querySelector(".menu-btn__label");
      const setOpen = (open) => {
        toggle.setAttribute("aria-expanded", String(open));
        label.textContent = open ? "Close" : "Menu";
        menu.hidden = !open;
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
        <footer class="site-footer">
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
        </footer>`;
    }
  }

  customElements.define("site-header", SiteHeader);
  customElements.define("site-footer", SiteFooter);
})();
