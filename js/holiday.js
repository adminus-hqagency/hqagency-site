/* =========================================================================
   HOLIDAY DECORATIONS: hero tag and footer lights. (The snow, the string lights and the
   snowy roofs are part of the 3D street: scene/street.js.)
   Loaded by js/components.js only while SITE.holidayMode is true (js/config.js),
   so turning holiday mode off removes all of it. The banner and Santa hat are
   drawn with the header in js/components.js.
   ========================================================================= */

(function () {
  const site = window.SITE;
  if (!site || !site.holidayMode) return;
  const H = site.holiday;

  /* ---------- Hero tag ---------- */
  document.querySelectorAll("[data-holiday-tag]").forEach((el) => {
    el.innerHTML = `${site.flake}<span>${site.esc(H.heroTag)}</span>`;
    el.hidden = false;
  });

  /* ---------- Lights along the top of the footer ---------- */
  const footer = document.querySelector(".site-footer");
  if (footer) lights(footer);

  function lights(host) {
    const wrap = document.createElement("div");
    wrap.className = "lights";
    wrap.setAttribute("aria-hidden", "true");
    host.prepend(wrap);
    function draw() {
      const w = host.clientWidth;
      const gap = w < 600 ? 44 : 56;
      const n = Math.max(6, Math.floor(w / gap));
      const step = w / n;
      const sag = 9;
      // the wire: a soft scallop between hooks
      let d = `M0 2`;
      for (let i = 0; i < n; i++) d += ` Q${(i + 0.5) * step} ${2 + sag * 2} ${(i + 1) * step} 2`;
      let bulbs = "";
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * step;
        const y = 2 + sag;                     // lowest point of each scallop
        const tone = i % 3 === 1 ? "o" : "w";  // two white, one orange
        const dur = (2.6 + Math.random() * 2.8).toFixed(2);
        const delay = (-Math.random() * 5).toFixed(2);
        const tilt = (Math.random() * 16 - 8).toFixed(1);
        bulbs += `<g class="bulb bulb--${tone}" transform="translate(${x.toFixed(1)} ${y}) rotate(${tilt})" style="--d:${dur}s;--l:${delay}s"><rect x="-2.5" y="-1" width="5" height="4" fill="#3a3a3e"/><path d="M0 3c3.4 0 4.6 3.4 4.6 6.4C4.6 13 2.6 15.5 0 15.5S-4.6 13-4.6 9.4C-4.6 6.4-3.4 3 0 3Z"/></g>`;
      }
      wrap.innerHTML = `<svg viewBox="0 0 ${w} 34" width="${w}" height="34" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#3a3a3e" stroke-width="1.5"/>${bulbs}</svg>`;
    }
    let rt = 0;
    new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(draw, 150); }).observe(host);
    draw();
  }
})();
