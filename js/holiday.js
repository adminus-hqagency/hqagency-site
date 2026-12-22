/* =========================================================================
   HOLIDAY DECORATIONS: hero tag, light snow behind the laptop and phone, footer lights.
   Loaded by js/components.js only while SITE.holidayMode is true (js/config.js),
   so turning holiday mode off removes all of it. The banner and Santa hat are
   drawn with the header in js/components.js.
   ========================================================================= */

(function () {
  const site = window.SITE;
  if (!site || !site.holidayMode) return;
  const H = site.holiday;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Hero tag ---------- */
  document.querySelectorAll("[data-holiday-tag]").forEach((el) => {
    el.innerHTML = `${site.flake}<span>${site.esc(H.heroTag)}</span>`;
    el.hidden = false;
  });

  /* ---------- Snow over the home page hero ---------- */
  const hero = document.querySelector("[data-snow]");
  if (hero && !reduce.matches) snow(hero);

  function snow(host) {
    const canvas = document.createElement("canvas");
    canvas.className = "snow";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Pre-drawn flakes (three softness levels) so each frame is only image copies.
    const sprite = (r, blur) => {
      const c = document.createElement("canvas");
      const size = Math.ceil((r + blur + 2) * 2 * dpr);
      c.width = c.height = size;
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      const m = size / dpr / 2;
      // a faint dark rim so white flakes read on the light hero
      g.shadowColor = "rgba(11, 11, 12, 0.55)";
      g.shadowBlur = blur;
      const grad = g.createRadialGradient(m, m, 0, m, m, r);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(250,251,253,0.95)");
      grad.addColorStop(1, "rgba(214,219,227,0)");
      g.fillStyle = grad;
      g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.fill();
      return c;
    };
    const sprites = [sprite(4, 5), sprite(4, 2.5), sprite(4, 1.2)]; // far (soft), middle, near (crisp)

    let W = 0, Hh = 0, flakes = [];
    const rand = (a, b) => a + Math.random() * (b - a);
    function make(top) {
      const z = Math.random();               // depth: 0 far, 1 near
      return {
        x: rand(0, W), y: top ? rand(-Hh, Hh) : rand(-40, -8),
        r: 0.6 + z * 2.6,                     // radius in CSS px
        a: 0.35 + z * 0.55,                   // opacity
        vy: 14 + z * 46,                      // px a second
        sway: rand(6, 22) * (0.4 + z), phase: rand(0, Math.PI * 2), freq: rand(0.3, 0.9),
        s: sprites[z < 0.33 ? 0 : z < 0.7 ? 1 : 2],
      };
    }
    function size() {
      const r = host.getBoundingClientRect();
      W = r.width; Hh = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr);
      canvas.style.width = W + "px"; canvas.style.height = Hh + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (W * Hh) / 9000) * (W < 700 ? 0.6 : 1));
      flakes = Array.from({ length: n }, () => make(true));
    }

    let raf = 0, last = 0, visible = true;
    function frame(t) {
      raf = 0;
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      ctx.clearRect(0, 0, W, Hh);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += f.freq * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y > Hh + 10) Object.assign(f, make(false));
        const d = f.r * 2 * (f.s.width / dpr / 8);
        ctx.globalAlpha = f.a;
        ctx.drawImage(f.s, x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      run();
    }
    const paused = () => document.documentElement.classList.contains("holiday-paused");
    const run = () => { if (!raf && visible && !document.hidden && !reduce.matches && !paused()) raf = requestAnimationFrame(frame); };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; };

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); }).observe(host);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : run()));
    document.addEventListener("holiday:pause", (e) => (e.detail ? stop() : run())); // flakes stay where they are
    reduce.addEventListener("change", () => { if (reduce.matches) { stop(); ctx.clearRect(0, 0, W, Hh); } else run(); });
    let rt = 0;
    new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(size, 120); }).observe(host);
    size();
    run();
  }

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
