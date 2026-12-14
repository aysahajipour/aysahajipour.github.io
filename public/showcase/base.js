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


  /* Demo protection: a small corner "preview" badge plus a faint tiled pattern that sits behind the
     content (never over text), no copy/drag/context menu, and the page hides itself while the tab
     is in the background or about to be printed. Browsers cannot fully block OS screenshots. */
  function protect() {
    const mark = document.createElement("div");
    mark.className = "demo-mark";
    mark.setAttribute("aria-hidden", "true");
    const badge = document.createElement("div");
    badge.className = "demo-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.innerHTML = "PREVIEW<span> · AISA STUDIO</span>";
    const shield = document.createElement("div");
    shield.className = "demo-shield";
    shield.setAttribute("role", "alert");
    shield.innerHTML = '<strong>پیش‌نمایش موقتاً پنهان شد</strong><p>این صفحه پیش‌نمایش طراحی AISA STUDIO است و برای ذخیره یا ثبت تصویر در نظر گرفته نشده.</p><a href="../../demo/#request">سفارش سایت مشابه</a>';
    document.body.append(mark, badge, shield);

    const paint = () => {
      const canvas = document.createElement("canvas");
      const r = Math.min(window.devicePixelRatio || 1, 2), w = 360, h = 200;
      canvas.width = w * r; canvas.height = h * r;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(r, r); ctx.translate(w / 2, h / 2); ctx.rotate(-0.32);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      const spaced = (t) => t.split("").join("\u200A");
      ctx.font = "600 18px Vazirmatn, 'Helvetica Neue', Arial, sans-serif";
      ctx.fillText(spaced("PREVIEW · AISA STUDIO"), 0, 0);
      mark.style.backgroundImage = 'url("' + canvas.toDataURL("image/png") + '")';
    };
    paint();
    if (document.fonts) document.fonts.ready.then(paint);

    const hide = () => document.documentElement.classList.add("demo-hidden");
    const show = () => document.documentElement.classList.remove("demo-hidden");
    ["contextmenu", "copy", "cut", "dragstart"].forEach((name) => document.addEventListener(name, (e) => {
      if (!e.target.closest || !e.target.closest("input, textarea")) e.preventDefault();
    }));
    document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); else show(); });
    window.addEventListener("focus", show);
    document.addEventListener("pointerdown", show);
    window.addEventListener("beforeprint", hide);
    window.addEventListener("afterprint", show);
    window.addEventListener("keydown", (e) => {
      const k = (e.key || "").toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "p" || k === "s")) { e.preventDefault(); window.toast("ذخیره و چاپ دمو در دسترس نیست."); }
      if (k === "printscreen" || (e.metaKey && e.shiftKey && ["3", "4", "5", "s"].includes(k))) { hide(); setTimeout(show, 3000); }
    }, true);
    setInterval(() => {
      const css = badge.isConnected && getComputedStyle(badge);
      if (!css || css.display === "none" || css.visibility !== "visible" || Number(css.opacity) < 0.5) document.documentElement.classList.add("demo-tampered");
    }, 1500);
  }

  document.addEventListener("DOMContentLoaded", () => {
    protect();
    if (!document.querySelector(".demo-bar")) {
      const html = '<aside class="demo-bar" aria-label="نوار دمو"><span>نمونه‌کار طراحی AISA STUDIO؛ محتوا و اطلاعات تماس نمونه‌اند.</span><a href="../../#project-brief">همین سبک را برای من بساز</a></aside>';
      const skip = document.querySelector("body > .skip");
      if (skip) skip.insertAdjacentHTML("afterend", html);
      else document.body.insertAdjacentHTML("afterbegin", html);
    }

    document.querySelectorAll("[data-nav-toggle]").forEach((btn) => {
      const target = document.getElementById(btn.getAttribute("aria-controls"));
      if (!target) return;
      const isOpen = () => btn.getAttribute("aria-expanded") === "true";
      const setOpen = (open) => {
        btn.setAttribute("aria-expanded", String(open));
        target.toggleAttribute("data-open", open);
      };
      btn.addEventListener("click", () => setOpen(!isOpen()));
      target.addEventListener("click", (e) => {
        if (e.target.closest("a")) setOpen(false);
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isOpen()) { setOpen(false); btn.focus(); }
      });
      document.addEventListener("click", (e) => {
        if (isOpen() && !btn.contains(e.target) && !target.contains(e.target)) setOpen(false);
      });
    });
  });
})();
