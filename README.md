# HQ Agency website

Built from the brand-site starter (`~/web design context/starter/`) and the vault's Layout Patterns. Static, no build step.

Pages: Home (`index.html`), Client work (`client-work.html`; `work.html` only redirects there), the Pyn Visuals, Ideal Lawncare and Platinum A.V. previews, Services, Pricing, Build your package, Web design in the Tri-Cities, Contact and Privacy. Only real client sites are shown; their screenshots are in `assets/work/`. The concept sites were removed in Dec 2026 (they are in git history).

The pages were regenerated from one template in the Dec 2026 redesign: square corners everywhere (`--radius: 0`), the logo centred in the header, and Instagram in the header, footer and contact page.

## Preview locally

```bash
python3 -m http.server 8743
```

Then open http://localhost:8743.

## Edit content

Business details, nav, services and the example sites list are all in `js/config.js` (`window.SITE`). Empty values are hidden on the site. Page copy is in the HTML.

## Live website previews

`pyn-visuals.html` shows a real website in a browser or phone frame (`js/preview.js`). Screenshots show first; the real site loads in the frame only when a visitor clicks "Click around the live site". To add another site: add it to `SITE.liveSites`, put `<shot>-desktop.jpg` (1440×900) and `<shot>-phone.jpg` (780×1688) in `assets/work/`, and copy `pyn-visuals.html`. Sites that block being framed (`X-Frame-Options` or `frame-ancestors`) can't use the live view.

## Platinum A.V. (platinum-av/)

The whole Platinum A.V. site is hosted here in `platinum-av/` until it has its own web address. Don't edit it here: change it in `Desktop/PAV`, then run `node tools/hq.mjs <this folder>` from there. That replaces `platinum-av/` and tells search engines to skip it. When it moves, change `url` and `domain` in `SITE.liveSites` and the links in `client-work.html` and `platinum-av.html`, and delete the folder.

## Contact form

Messages go to **Formspree** (`form.endpoint` in `js/config.js`, and the form's `action` in `contact.html`). Formspree emails each one to the address on the Formspree account and keeps a copy in its dashboard. The `_gotcha` field is Formspree's spam honeypot.

To switch to Netlify Forms, set `form.endpoint` to `"netlify"` and add `data-netlify="true"` plus a hidden `form-name` field to the form. With `""`, the form tells visitors plainly that nothing was sent.

## Package builder (build-your-package.html)

- Package, refresh and AI help bot prices come from `pricing` in `js/config.js` (same as the Pricing page).
- Add-on prices shown on the page live in `approvedPrices` in `js/package-pricing.js`. Remove an entry
  and that option shows "Priced in your quote" and stays out of the totals instead.
  The file is public, so only list prices HQ has approved.
- The pricing tests are in `../package-builder-private/` (outside this repo). Run
  `node --test package-builder-private/` from the `hq-agency` folder after any pricing change.
- Requests go through the same Formspree form as the Contact page (`site.sendForm` in `js/main.js`).
  Nothing on the page takes payment.

## Cache busting

Pages load CSS, JS and icons with `?v=YYYYMMDD`. After changing any of those files, update the date in all five pages (and the logo/icon paths in `js/config.js` and `js/help-bot.js`) so visitors' browsers fetch the new versions.

## Publish

Netlify: drag this `site` folder onto your site's **Deploys** page. GitHub Pages: Settings → Pages → `main` / root.

See `OWNER-CHECKLIST.md` for what still needs real details.

### Sales tax in the package builder
- Every price is before sales tax, and the page says so next to the totals, in the intro and on the Pricing page.
- Visitors can switch on "Show estimated sales tax". Their browser then asks the Washington Department of Revenue rate lookup
  (`webgis.dor.wa.gov/webapi/AddressRates.aspx`, free and needs no key) for the rate at their ZIP code, or their street + ZIP for an exact rate.
  The tax is added to the totals and sent with the request (`sales_tax` field and the summary). The invoice has the final tax.
- Visitor location isn't used, because sales tax follows the customer's business address, not where they're browsing from.

## Holiday mode

`holidayMode` at the top of `js/config.js` is the one switch for the holiday update. While it's `true` the site shows the sliding sale banner (with a pause button that stops all holiday motion), the hero holiday tag, snow, string lights and snowy roofs in the 3D street, the Santa hat on the header logo and the lights along the footer, and takes `holiday.discount` (25%) off one-time build prices for new sites and refreshes. Monthly plans, the stand-alone AI help bot and add-ons are never discounted. The regular prices in `pricing` never change, so setting `holidayMode: false` brings everything back as it was. The decorations live in `js/holiday.js` and the "HOLIDAY MODE" block at the end of `css/styles.css`; the banner and hat are drawn in `js/components.js`.

## Home page 3D (laptop and phone, Dec 2026)

- The home page opens with one 3D laptop and one phone. They move through five steps as the page scrolls: overview, website, phone, booking, AI help.
- `scene/devices.js` holds both models, the lighting and the movement. The `STEPS` table sets where each device and the camera are at every step.
- `scene/screens.js` draws what is on the screens: Ridgeline Detail Co., an example business we made up. Never list it as a client.
- `js/home.js` connects the scroll and the buttons, and fills in the prices from `js/config.js` and `js/package-pricing.js`.
- `scene/stills/` are the pictures shown first, and kept where 3D can't run or data saver is on. After changing `scene/`, redraw them from the `hq-agency` folder with `node scene-tools/stills.mjs`.
- `css/home.css` is only for the home page. `css/styles.css` is shared, light by default; add `class="dark"` to a section for the charcoal look.
- The earlier 3D street and on-page builder are in git history (commit 4556c42).
