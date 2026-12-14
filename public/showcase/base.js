/* Shared helpers: Persian numbers, toast, nav toggle, demo bar. No dependencies. */
(function () {
  const fa = new Intl.NumberFormat("fa-IR");
  window.fa = {
    num: (n) => fa.format(n),
    toman: (n) => fa.format(n) + " تومان",
  };

  let timer;
  window.toast = function (msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.append(el);
    }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add("on"));
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("on"), 2600);
  };


  /* Demo protection: a tiled "demo only" watermark over the whole page, no copy/drag/context menu,
     and the page hides itself while the tab is in the background or about to be printed.
     Browsers cannot fully block OS screenshots; the watermark makes any capture unusable. */
  function protect() {
    const mark = document.createElement("div");
    mark.className = "demo-mark";
    mark.setAttribute("aria-hidden", "true");
    const shield = document.createElement("div");
    shield.className = "demo-shield";
    shield.setAttribute("role", "alert");
    shield.innerHTML = '<strong>پیش‌نمایش موقتاً پنهان شد</strong><p>این صفحه پیش‌نمایش طراحی AYSA STUDIO است و برای ذخیره یا ثبت تصویر در نظر گرفته نشده.</p><a href="../../demo/#request">سفارش سایت مشابه</a>';
    document.body.append(mark, shield);

    const paint = () => {
      const canvas = document.createElement("canvas");
      const r = Math.min(window.devicePixelRatio || 1, 2), w = 760, h = 260;
      canvas.width = w * r; canvas.height = h * r;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(r, r); ctx.translate(w / 2, h / 2);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.18)"; ctx.shadowBlur = 10;
      ctx.fillStyle = ctx.strokeStyle = "rgba(255,255,255,0.55)";
      const spaced = (t) => t.split("").join("\u200A\u2009");
      ctx.font = "250 68px Vazirmatn, 'Helvetica Neue', Arial, sans-serif";
      ctx.fillText(spaced("PREVIEW"), 0, -30);
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-70, 26); ctx.lineTo(70, 26); ctx.stroke();
      ctx.font = "600 14px Vazirmatn, 'Helvetica Neue', Arial, sans-serif";
      ctx.fillText(spaced("AYSA STUDIO"), 0, 56);
      mark.style.backgroundImage = 'url("' + canvas.toDataURL("image/png") + '")';
    };
    paint();
    if (document.fonts) document.fonts.ready.then(paint);

    const hide = () => document.documentElement.classList.add("demo-hidden");
    const show = () => document.documentElement.classList.remove("demo-hidden");
    ["contextmenu", "copy", "cut", "dragstart"].forEach((name) => document.addEventListener(name, (e) => {
      if (!e.target.closest || !e.target.closest("input, textarea")) e.preventDefault();
    }));
    document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);
    document.addEventListener("pointerdown", show);
    window.addEventListener("beforeprint", hide);
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "p" || k === "s")) { e.preventDefault(); window.toast("ذخیره و چاپ دمو در دسترس نیست."); }
      if (k === "printscreen" || (e.metaKey && e.shiftKey && ["3", "4", "5", "s"].includes(k))) { hide(); setTimeout(show, 3000); }
    }, true);
    setInterval(() => {
      const css = mark.isConnected && getComputedStyle(mark);
      if (!css || css.display === "none" || css.visibility !== "visible" || Number(css.opacity) < 0.5) document.documentElement.classList.add("demo-tampered");
    }, 1500);
  }

  document.addEventListener("DOMContentLoaded", () => {
    protect();
    const bar = document.querySelector(".demo-bar");
    if (!bar) document.body.insertAdjacentHTML("afterbegin",
      '<div class="demo-bar"><span>نمونه‌کار طراحی AYSA STUDIO؛ محتوا و اطلاعات تماس نمونه‌اند.</span><a href="../../#project-brief">همین سبک را برای من بساز</a></div>');

    document.querySelectorAll("[data-nav-toggle]").forEach((btn) => {
      const target = document.getElementById(btn.getAttribute("aria-controls"));
      if (!target) return;
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        target.toggleAttribute("data-open", !open);
      });
      target.addEventListener("click", (e) => {
        if (e.target.closest("a")) { btn.setAttribute("aria-expanded", "false"); target.removeAttribute("data-open"); }
      });
    });
  });
})();
