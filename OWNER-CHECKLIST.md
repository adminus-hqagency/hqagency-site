# Owner checklist

Things the site needs from you before it's ready for clients. Nothing here was made up; these are blanks.

- [x] **Contact email** → admin@hqagencys.com (`js/config.js` `business.email`, `privacy.html`, the bot prompt). Verify the domain by about Dec 9, 2026 or it stops working.
- [ ] **Privacy policy** → `privacy.html`, effective Dec 1, 2026. Update it when you add a tool that collects information, and have a lawyer review it if you can.
- [x] **Prices** (Dec 2, 2026): monthly plans $50 / $125 / $200, AI help bot $249 + $50/mo. Change them in `js/config.js` `pricing` and in the bot's `prompt.md`, then redeploy the bot.
- [ ] **OpenAI monthly budget** → set in the HQ project in OpenAI. The bot also stops itself at 200 questions a day and 2,000 a month (`limits` in the bot's client.json).
- [x] **Contact form** → connected to Formspree. Send yourself a test message from the live Contact page and confirm it arrives (the first one may ask you to confirm the form in Formspree).
- [ ] **Location / service area** (optional) → `business.city`, `state`, `region`
- [ ] **Phone and Instagram** (optional) → `business.phoneDisplay`/`phoneHref`, `instagramUrl`/`instagramHandle`
- [x] **Logo**: HQ logo set is in `../brand-kit/` and on the site (`assets/brand/`).
- [x] **Domain**: hqagencys.com points to GitHub Pages (`CNAME` file; DNS at Squarespace under admin@hqagencys.com).
- [x] **Sharing image**: `assets/brand/og-image.jpg` is set on every page.
- [x] **Player photos**: on Dec 1, 2026 Hayden confirmed permission for all player photos used to advertise HQ. Keep the written releases (a parent or guardian's for minors).
- [ ] **Real client work**: when you finish a paid project, add it to the top of the `work` list in `js/config.js` with a screenshot in `assets/work/`.
- [x] **AI help bot** → live: Cloudflare Worker `hq-help-bot` using your OpenAI key (see `../help-bot-worker/README.md`). Keep a monthly budget limit set in OpenAI.
