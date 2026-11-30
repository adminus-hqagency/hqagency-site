/* Website preview (pyn-visuals.html): page tabs, desktop/phone switch, and the real site
   loaded inside the frame only when the visitor asks for it. Sites are in SITE.liveSites. */
(function () {
  const VIEW = { desktop: [1440, 900], phone: [390, 844] };
  const esc = window.SITE.esc;
  document.querySelectorAll("[data-preview]").forEach((root) => {
    const s = (window.SITE.liveSites || []).find((x) => x.slug === root.dataset.preview);
    if (!s) return;
    let page = 0, live = false, ready = false;
    let device = window.matchMedia("(max-width: 760px)").matches ? "phone" : "desktop";

    root.innerHTML = `
      <div class="preview__controls">
        <div class="preview__tabs" role="group" aria-label="Page to preview">
          ${s.pages.map((p, i) => `<button class="filter" type="button" data-page="${i}">${esc(p.label)}</button>`).join("")}
        </div>
        <div class="preview__tabs" role="group" aria-label="Screen size">
          <button class="filter" type="button" data-device="desktop">Desktop</button>
          <button class="filter" type="button" data-device="phone">Phone</button>
        </div>
      </div>
      <div class="preview__stage">
        <div class="preview__window">
          <div class="preview__bar"><span class="preview__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="preview__url"></span></div>
          <div class="preview__screen">
            <img class="preview__shot" alt="" />
            <button class="btn preview__go" type="button">Click around the live site</button>
          </div>
        </div>
      </div>
      <p class="preview__note" role="status"></p>`;

    const $ = (q) => root.querySelector(q);
    const win = $(".preview__window"), screen = $(".preview__screen"), shot = $(".preview__shot"), go = $(".preview__go");
    let frame = null;

    const fit = () => {
      if (!frame) return;
      const [w] = VIEW[device];
      const k = screen.clientWidth / w;
      frame.style.width = w + "px";
      frame.style.height = screen.clientHeight / k + "px";
      frame.style.transform = `scale(${k})`;
    };
    const draw = () => {
      const p = s.pages[page], [w, h] = VIEW[device];
      root.querySelectorAll("[data-page]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.page === page)));
      root.querySelectorAll("[data-device]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.device === device)));
      win.classList.toggle("preview__window--phone", device === "phone");
      $(".preview__url").textContent = device === "phone" ? s.domain : s.domain + (p.path ? "/" + p.path : "");
      shot.hidden = ready;
      go.hidden = live;
      shot.width = w; shot.height = h;
      shot.src = `assets/work/${p.shot}-${device}.jpg`;
      shot.alt = `${s.title} website, ${p.label} page, on a ${device === "phone" ? "phone" : "desktop screen"}.`;
      $(".preview__note").textContent = live && !ready ? "Loading the live site…" : live
        ? "This is the real site, running live. Scroll and click inside the window."
        : "Pick a page or a screen size, or click around the live site right here.";
      fit();
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.page) { page = +b.dataset.page; if (frame) frame.src = s.url + s.pages[page].path; }
      else if (b.dataset.device) device = b.dataset.device;
      else if (b === go) {
        live = true;
        frame = document.createElement("iframe");
        frame.className = "preview__frame";
        frame.title = `${s.title} website, live`;
        frame.src = s.url + s.pages[page].path;
        frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.style.opacity = "0"; // the screenshot stays up until the live page has loaded
        frame.addEventListener("load", () => {
          if (ready) return;
          ready = true;
          frame.style.opacity = "1";
          draw();
        });
        screen.append(frame);
      }
      draw();
    });
    new ResizeObserver(fit).observe(screen);
    draw();
  });
})();
