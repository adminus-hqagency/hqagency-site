/* HQ Agency: home page scene and demo (index.html).
   - The storefront hero: four steps (website, phone, booking, AI help). On wide screens with
     motion allowed the scene stays in place while the page scrolls and the step follows the
     scroll position; the browser keeps the scroll (no wheel handling). Elsewhere the step
     buttons swap the scene directly. A pointer tilt runs on fine pointers only.
   - The "See what your website can do" demo: tabs, a quote estimate, booking slots and sample
     help-bot answers. Every form stops at preventDefault: nothing is sent or stored. */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const held = matchMedia("(min-width: 1000px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)");

  /* ---------- Storefront hero ---------- */
  const story = document.querySelector("[data-story]");
  const rig = document.querySelector("[data-rig]");
  if (story && rig) {
    const buttons = [...story.querySelectorAll(".story__steps button")];
    const say = story.querySelector("[data-say]");
    const screens = [...rig.querySelectorAll("[data-m]")];
    const lines = [
      "<strong>A website built for your business.</strong> Designed around the one thing you want visitors to do: call, book, visit or buy.",
      "<strong>The same site, laid out for phones.</strong> Most local customers find you on a phone, so we design for it first.",
      "<strong>Booking without the phone tag.</strong> Customers pick a service and an open time, and you get the details.",
      "<strong>An AI help bot that knows your business.</strong> It answers from facts you approve, day and night, and hands harder questions to you.",
    ];
    let current = -1;
    const setStep = (n) => {
      n = Math.max(0, Math.min(3, n));
      if (n === current) return;
      current = n;
      rig.dataset.step = String(n);
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
      const show = n < 2 ? 0 : n;
      screens.forEach((s) => s.classList.toggle("is-off", Number(s.dataset.m) !== show));
      if (say) say.innerHTML = lines[n];
    };
    const range = () => {
      const top = story.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72);
      return { top, len: Math.max(1, story.offsetHeight - (innerHeight - 72)) };
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (!held.matches) return;
        const { top, len } = range();
        const p = (scrollY - top) / len;
        setStep(p < 0 ? 0 : Math.floor(Math.min(0.999, p) * 4));
      });
    };
    buttons.forEach((b) => b.addEventListener("click", () => {
      const n = Number(b.dataset.step);
      if (held.matches) {
        const { top, len } = range();
        scrollTo({ top: top + len * ((n + 0.5) / 4), behavior: reduce.matches ? "auto" : "smooth" });
      }
      setStep(n);
    }));
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    held.addEventListener("change", () => { if (!held.matches) setStep(current < 0 ? 0 : current); onScroll(); });
    setStep(0);
    onScroll();

    // Pointer tilt: small, fine pointers only, off under reduced motion.
    const set = rig.querySelector("[data-rig-set]");
    if (set && matchMedia("(pointer: fine)").matches) {
      let raf = 0;
      story.addEventListener("pointermove", (e) => {
        if (reduce.matches) return;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = rig.getBoundingClientRect();
          const x = (e.clientX - (r.left + r.width / 2)) / r.width;
          const y = (e.clientY - (r.top + r.height / 2)) / r.height;
          set.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
          set.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
        });
      });
      story.addEventListener("pointerleave", () => { set.style.setProperty("--ry", "0deg"); set.style.setProperty("--rx", "0deg"); });
    }
  }

  /* ---------- Demo: tabs ---------- */
  const tabs = [...document.querySelectorAll(".demo__tab")];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const k = e.key;
      let j = null;
      if (k === "ArrowDown" || k === "ArrowRight") j = (i + 1) % tabs.length;
      if (k === "ArrowUp" || k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (k === "Home") j = 0;
      if (k === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

  /* ---------- Demo: quote ---------- */
  const quote = document.querySelector('[data-demo="quote"]');
  if (quote) {
    const total = quote.querySelector("[data-demo-total]");
    const done = quote.querySelector("[data-demo-done]");
    const calc = () => {
      const size = Number(quote.querySelector('[name="size"]:checked').value);
      const pkg = Number(quote.querySelector('[name="pkg"]:checked').value);
      total.textContent = money(size === 1 ? pkg : Math.round((pkg * size) / 10) * 10 - 1);
      return total.textContent;
    };
    quote.addEventListener("change", () => { calc(); done.hidden = true; });
    quote.addEventListener("submit", (e) => {
      e.preventDefault(); // demo: never sent
      const fields = [["name", "ex-name-err"], ["contact", "ex-phone-err"]];
      let first = null;
      fields.forEach(([n, id]) => {
        const el = quote.querySelector(`[name="${n}"]`);
        const bad = !el.value.trim();
        el.setAttribute("aria-invalid", String(bad));
        document.getElementById(id).hidden = !bad;
        if (bad && !first) first = el;
      });
      if (first) { first.focus(); done.hidden = true; return; }
      const name = quote.querySelector('[name="name"]').value.trim().split(/\s+/)[0];
      done.textContent = `Demo only: on a real site, Ridgeline would now get ${name}'s request for ${calc()} and reply. Nothing was sent.`;
      done.hidden = false;
    });
    calc();
  }

  /* ---------- Demo: booking ---------- */
  const book = document.querySelector('[data-demo="book"]');
  if (book) {
    const daysEl = book.querySelector("[data-demo-days]");
    const timesEl = book.querySelector("[data-demo-times]");
    const done = book.querySelector("[data-demo-done]");
    // Fixed sample week, so it never depends on today's date.
    const days = [["Thu", "18"], ["Fri", "19"], ["Sat", "20"], ["Mon", "22"]];
    const slots = ["8:00 am", "10:30 am", "1:00 pm", "3:30 pm"];
    const taken = { 0: [0, 2], 1: [0], 2: [1, 2, 3], 3: [3] };
    daysEl.innerHTML = days.map(([d, n], i) => `<label><input type="radio" name="day" value="${i}"${i === 1 ? " checked" : ""} /><span>${d} ${n}</span></label>`).join("");
    const drawTimes = () => {
      const d = Number(book.querySelector('[name="day"]:checked').value);
      const busy = taken[d] || [];
      const free = slots.map((_, i) => i).filter((i) => !busy.includes(i));
      timesEl.innerHTML = slots.map((s, i) => {
        const off = busy.includes(i);
        return `<label><input type="radio" name="time" value="${s}"${off ? " disabled" : ""}${i === free[0] ? " checked" : ""} /><span>${s}${off ? '<span class="visually-hidden"> (taken)</span>' : ""}</span></label>`;
      }).join("");
    };
    book.addEventListener("change", (e) => { if (e.target.name === "day") drawTimes(); done.hidden = true; });
    book.addEventListener("submit", (e) => {
      e.preventDefault(); // demo: never booked or sent
      const svc = book.querySelector('[name="svc"]:checked').value;
      const d = days[Number(book.querySelector('[name="day"]:checked').value)];
      const t = book.querySelector('[name="time"]:checked');
      done.textContent = t
        ? `Demo only: ${svc} on ${d[0]} ${d[1]} at ${t.value} would now be held, and Ridgeline would get the details. Nothing was booked or sent.`
        : "Every time that day is taken. Pick another day.";
      done.hidden = false;
    });
    drawTimes();
  }

  /* ---------- Demo: sample help-bot answers (written for the demo, not AI) ---------- */
  const bot = document.querySelector('[data-demo="bot"]');
  if (bot) {
    const log = bot.querySelector("[data-demo-log]");
    const answers = [
      "Yes. We come to homes and workplaces in <b>Kennewick, Richland and Pasco</b>, and West Richland too.",
      "A full detail takes about <b>3 to 4 hours</b>, depending on the vehicle. You can stay or leave the keys with us.",
      "Saturday the 20th has one opening left, at <b>8:00 am</b>. Want me to open booking with that time picked?",
      "I'm not sure about boats, so I don't want to guess. <b>Leave your number</b> and the owner will text you back today.",
    ];
    const qs = [...bot.querySelectorAll("[data-q]")];
    let timer = 0;
    qs.forEach((b) => b.addEventListener("click", () => {
      clearTimeout(timer);
      qs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const me = document.createElement("p");
      me.className = "ex__msg ex__msg--me";
      me.textContent = b.textContent;
      const reply = document.createElement("p");
      reply.className = "ex__msg";
      log.replaceChildren(me, reply);
      const answer = answers[Number(b.dataset.q)];
      if (reduce.matches) { reply.innerHTML = answer; return; }
      reply.innerHTML = '<span class="ex__typing" aria-label="Typing"><i></i><i></i><i></i></span>';
      timer = setTimeout(() => { reply.innerHTML = answer; }, 650);
    }));
  }
})();
