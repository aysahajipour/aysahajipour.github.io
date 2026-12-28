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

  /* Bring a block that just changed (next question, result, confirmation) under the sticky bars,
     but only when its top is hidden, it is too far down to notice, or it is cut although it would fit. */
  window.reveal = function (el) {
    if (!el) return;
    requestAnimationFrame(() => {
      let edge = 0;
      document.querySelectorAll(".demo-bar, .site-header").forEach((bar) => {
        if (getComputedStyle(bar).position === "sticky") edge += bar.offsetHeight;
      });
      const { top, height } = el.getBoundingClientRect();
      const cut = top + height > innerHeight && height < innerHeight - edge - 14;
      if (top >= edge && top < innerHeight * 0.45 && !cut) return;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, scrollY + top - edge - 14), behavior: calm ? "auto" : "smooth" });
    });
  };

  /* The phone's Back gesture closes an open dialog instead of leaving the page. Opening one adds a history
     step; closing it with its own button takes that step away again, without moving the page. */
  function backClosesDialogs() {
    const dialogs = document.querySelectorAll("dialog");
    if (!dialogs.length || window.top !== window.self) return;
    let stepped = false;
    const anyOpen = () => document.querySelector("dialog[open]");
    const sync = () => {
      if (anyOpen()) {
        if (stepped) return;
        stepped = true;
        history.scrollRestoration = "manual";
        history.pushState({ dialog: 1 }, "");
      } else if (stepped) {
        stepped = false;
        if (history.state && history.state.dialog) history.back();
      }
    };
    const watch = new MutationObserver(sync);
    dialogs.forEach((d) => watch.observe(d, { attributes: true, attributeFilter: ["open"] }));
    addEventListener("popstate", () => {
      if (stepped) { stepped = false; const d = anyOpen(); if (d) d.close(); }
      if (!anyOpen()) history.scrollRestoration = "auto";
    });
  }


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
    badge.innerHTML = "PREVIEW<span> · LIMESTACK.DEV</span>";
    const shield = document.createElement("div");
    shield.className = "demo-shield";
    shield.setAttribute("role", "alert");
    shield.innerHTML = '<strong>پیش‌نمایش موقتاً پنهان شد</strong><p>این صفحه پیش‌نمایش طراحی LIMESTACK.DEV است و برای ذخیره یا ثبت تصویر در نظر گرفته نشده.</p><a href="../../demo/">سفارش سایت مشابه</a>';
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
      ctx.font = "600 18px Estedad, 'Helvetica Neue', Arial, sans-serif";
      ctx.fillText(spaced("PREVIEW · LIMESTACK.DEV"), 0, 0);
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

  /* Runs only on this site. A demo that was saved, copied or hosted elsewhere shows where the original
     lives instead. "__AISA_HOSTS__" becomes the site's host names at deploy (scripts/protect-demos.mjs). */
  const HOSTS = "__AISA_HOSTS__";
  const hostList = Array.isArray(HOSTS) ? HOSTS : ["aysahajipour.github.io"];
  function lockIfCopied() {
    const h = location.hostname;
    if (location.protocol !== "file:" && (h === "localhost" || h === "127.0.0.1" || hostList.includes(h))) return false;
    const home = "https://" + (hostList.find((x) => x !== "aysahajipour.github.io" && !x.startsWith("www.")) || hostList[0]) + "/";
    document.documentElement.innerHTML = '<head><meta charset="utf-8"><title>LIMESTACK.DEV</title></head>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0e1a;color:#eef0ff;font-family:Estedad,Tahoma,sans-serif;direction:rtl;text-align:center">' +
      '<main style="max-width:440px;padding:24px"><h1 style="font-size:22px">این طراحی متعلق به LIMESTACK.DEV است</h1>' +
      '<p style="line-height:2;color:#b9bdd8">این صفحه فقط پیش‌نمایش است و خارج از سایت اصلی کار نمی‌کند. نسخهٔ واقعی آن را با برند خودت سفارش بده.</p>' +
      '<a href="' + home + '#project-brief" style="display:inline-block;margin-top:8px;padding:12px 24px;border-radius:999px;background:linear-gradient(100deg,#7c4dff,#d13a8e);color:#fff;font-weight:800;text-decoration:none">سفارش سایت در ' + home.replace(/^https:\/\/|\/$/g, "") + '</a></main></body>';
    return true;
  }


  /* Members only: the demos open for visitors signed in to the site's panel (Supabase session in
     localStorage). Others keep a blurred teaser and a sign-up card that brings them back here.
     "__AISA_AUTH_KEY__" becomes the Supabase session key at deploy (scripts/protect-demos.mjs);
     left as is (local preview, no Supabase configured) the demos stay open. */
  const AUTH_KEY = "__AISA_AUTH_KEY__";
  const GATE_TEXT = {
    fa: ["برای باز کردنش رایگان ثبت‌نام کن", "کمتر از یک دقیقه طول می‌کشد و بعدش به همین‌جا برمی‌گردی.", "ثبت‌نام رایگان", "حساب دارم", "بازگشت به سایت", "rtl"],
    en: ["This demo is for registered users", "Create a free account (takes under a minute) to open every demo. You will come straight back to this page afterwards. The sign-up form is in Persian.", "Sign up & view demo", "I have an account", "Back to the site", "ltr"],
    fr: ["Cette démo est réservée aux membres", "Créez un compte gratuit (moins d’une minute) pour ouvrir toutes les démos ; vous reviendrez ensuite directement ici. Le formulaire est en persan.", "S’inscrire et voir la démo", "J’ai déjà un compte", "Retour au site", "ltr"],
    ar: ["هذا العرض متاح للمستخدمين المسجّلين فقط", "أنشئ حسابًا مجانيًا (أقل من دقيقة) لفتح جميع العروض، وستعود بعدها مباشرة إلى هذه الصفحة. نموذج التسجيل بالفارسية.", "سجّل وشاهد العرض", "لدي حساب", "العودة إلى الموقع", "rtl"],
  };
  function signedIn() {
    if (AUTH_KEY.indexOf("__AISA") === 0) return true;
    try {
      const s = JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
      return Boolean(s && s.refresh_token && s.access_token);
    } catch (e) { return false; }
  }
  function gate() {
    if (signedIn()) return true;
    if (window.top !== window.self) return false;
    // The language the visitor came from (/en/, /fr/, /ar/ pages), else the one they picked, else Persian.
    let lang = "";
    try { const m = new URL(document.referrer).pathname.match(/^\/(en|fr|ar)\//); if (m && new URL(document.referrer).host === location.host) lang = m[1]; } catch (e) { /* no referrer */ }
    if (!lang) try { lang = localStorage.getItem("site-lang") || ""; } catch (e) { /* storage blocked */ }
    if (!GATE_TEXT[lang]) lang = "fa";
    const t = GATE_TEXT[lang];
    const next = encodeURIComponent(location.pathname);
    const home = lang === "fa" ? "/" : "/" + lang + "/";
    const box = document.createElement("div");
    box.className = "demo-gate";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", t[0]);
    box.innerHTML = '<div class="demo-gate-card" dir="' + t[5] + '" lang="' + lang + '"><strong></strong><p></p><div>' +
      '<a class="demo-gate-main" href="/account/?signup=1&next=' + next + '"></a>' +
      '<a class="demo-gate-alt" href="/account/?next=' + next + '"></a></div>' +
      '<a class="demo-gate-back" href="' + home + '#work"></a></div>';
    const links = box.querySelectorAll("a");
    box.querySelector("strong").textContent = t[0];
    box.querySelector("p").textContent = t[1];
    links[0].textContent = t[2]; links[1].textContent = t[3]; links[2].textContent = t[4];
    document.body.append(box);
    links[0].focus({ preventScroll: true });
    return false;
  }

  /* A one-time card that invites the visitor to order this design (not inside the home page preview). */
  function nudge() {
    if (window.top !== window.self) return;
    try { if (sessionStorage.getItem("aisa-nudge")) return; } catch (e) { /* storage blocked */ }
    const wanted = root.dataset.look ? "&look=" + root.dataset.look : "";
    const parts = location.pathname.split("/");
    const slug = parts[parts.indexOf("showcase") + 1] || "";
    let shown = false, late = false;
    const show = () => {
      if (shown) return;
      // Never over the full-screen scene: its words and dots sit where the card opens.
      const scene = document.querySelector(".mx-on .mx-story");
      const box = scene && scene.getBoundingClientRect();
      if (box && box.top < innerHeight * 0.6 && box.bottom > innerHeight * 0.4) { late = true; return; }
      // Nor over a form that is being filled in.
      if (document.activeElement && document.activeElement.closest("form")) { late = true; return; }
      const middle = document.elementFromPoint(innerWidth / 2, innerHeight * 0.6);
      if (middle && middle.closest("form,dialog")) { late = true; return; }
      shown = true;
      removeEventListener("scroll", onScroll);
      try { sessionStorage.setItem("aisa-nudge", "1"); } catch (e) { /* storage blocked */ }
      const card = document.createElement("aside");
      card.className = "demo-nudge";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-label", "سفارش همین طراحی");
      card.innerHTML = '<button type="button" class="demo-nudge-close" aria-label="بستن">×</button>' +
        "<strong>این طراحی را برای کسب‌وکار خودت می‌خواهی؟</strong>" +
        "<p>نسخهٔ واقعی با برند، محتوا و دامنهٔ خودت ساخته می‌شود؛ سریع، امن و آمادهٔ گوگل. شروع قیمت از ۴۰ میلیون تومان.</p>" +
        '<div><a class="demo-nudge-main" href="../../#project-brief">ثبت سفارش</a><a href="../../demo/?business=' + encodeURIComponent(slug) + wanted + '">اول شخصی‌سازی کن</a></div>';
      document.body.append(card);
      requestAnimationFrame(() => card.classList.add("on"));
      card.querySelector(".demo-nudge-close").addEventListener("click", () => card.remove());
      // After a while, or when the visitor reads on, only the button stays; on phones not even that, the bar on top has it.
      const from = scrollY;
      const shrink = () => { removeEventListener("scroll", further); if (matchMedia("(max-width: 760px)").matches) card.remove(); else card.classList.add("is-small"); };
      const further = () => { if (Math.abs(scrollY - from) > 420) shrink(); };
      addEventListener("scroll", further, { passive: true });
      setTimeout(() => { if (!card.matches(":hover,:focus-within")) shrink(); }, 9000);
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (late || (max > 0 && scrollY / max > 0.6)) show();
    };
    addEventListener("scroll", onScroll, { passive: true });
    setTimeout(show, 35000);
  }

  /* "I want one like this": the order form opens with this sample already named (see src/lib/leads.ts). */
  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest('a[href$="#project-brief"]');
    if (!link) return;
    const name = document.title.split(/[|·—–-]/)[0].trim();
    try {
      sessionStorage.setItem("aysa-brief-draft", JSON.stringify({ pkg: "", notes: "نمونه‌ی انتخابی: " + name + (looks.length ? "، سبک " + looks[root.dataset.look - 1] : "") + " (" + location.pathname + (looks.length ? "?look=" + root.dataset.look : "") + ")", goal: "سایتی شبیه نمونه‌ی «" + name + "» می‌خواهم." }));
    } catch (err) { /* storage blocked */ }
  });

  /* Samples that come in several looks: <html data-looks="first|second|third">, one style sheet each
     (data-look-sheet). ?look=2 opens the second; the choice is remembered for this sample. */
  const root = document.documentElement;
  const looks = (root.dataset.looks || "").split("|").filter(Boolean);
  const lookKey = "aisa-look-" + ((location.pathname.match(/showcase\/([a-z]+)/) || [])[1] || "");
  function lookNow() {
    let n = Number(new URLSearchParams(location.search).get("look"));
    if (!n) try { n = Number(sessionStorage.getItem(lookKey)); } catch (e) { /* storage blocked */ }
    return looks[n - 1] ? n : 1;
  }
  if (looks.length) {
    const n = lookNow();
    root.dataset.look = n;
    document.querySelectorAll("[data-look-sheet]").forEach((s) => { s.media = s.dataset.lookSheet === String(n) ? "all" : "not all"; });
  }
  /* Each design tells the page in its own order: <main data-flow="projects style ...|...|...">, one list per
     design, by id or class. A part that a design leaves out disappears together with the links to it. */
  function flow() {
    const main = document.querySelector("main[data-flow]");
    const list = main && main.dataset.flow.split("|")[(root.dataset.look || 1) - 1];
    if (!list) return;
    const parts = [...main.children], placed = new Set();
    list.trim().split(/\s+/).forEach((key) => {
      const part = parts.find((el) => !placed.has(el) && (el.id === key || el.classList.contains(key)));
      if (part) { placed.add(part); main.append(part); }
    });
    parts.filter((el) => !placed.has(el)).forEach((el) => {
      el.hidden = true;
      if (el.id) document.querySelectorAll('a[href="#' + el.id + '"]').forEach((a) => { (a.closest("li") || a).hidden = true; });
    });
  }

  /* On phones a long pile of cards becomes one row to swipe (data-swipe in the HTML, styles in base.css). */
  function swipeRows() {
    const small = matchMedia("(max-width: 760px)");
    document.querySelectorAll("[data-swipe]").forEach((row) => {
      // A row without buttons of its own can be moved with the arrow keys; the sample's script may still fill it.
      const reach = () => {
        const alone = small.matches && !!row.children.length && !row.querySelector("a[href],button,input,summary");
        if (!alone) { row.removeAttribute("tabindex"); return; }
        const title = row.closest("section") && row.closest("section").querySelector("h2");
        row.tabIndex = 0;
        if (title && title.id) row.setAttribute("aria-labelledby", title.id);
      };
      setTimeout(reach);
      // A new filter starts from the first card again.
      new MutationObserver(() => { row.scrollLeft = 0; reach(); }).observe(row, { childList: true, attributes: true, attributeFilter: ["data-filter", "data-count"] });
      small.addEventListener("change", reach); // the phone was turned
      swipeCount(row);
    });
  }
  /** "2 of 9" under a row of cards, so a visitor knows that there are more. */
  function swipeCount(row) {
    const note = document.createElement("p");
    note.className = "swipe-count";
    note.setAttribute("aria-hidden", "true");
    row.after(note);
    const count = () => {
      const cards = [...row.children].filter((card) => card.offsetWidth);
      note.hidden = cards.length < 2 || row.scrollWidth <= row.clientWidth + 4;
      if (note.hidden) return;
      const edge = row.getBoundingClientRect().right, start = parseFloat(getComputedStyle(row).paddingInlineStart) || 0;
      const atEnd = Math.abs(row.scrollLeft) >= row.scrollWidth - row.clientWidth - 4;
      const passed = cards.filter((card) => card.getBoundingClientRect().right > edge - start + card.offsetWidth / 2).length;
      const now = atEnd ? cards.length : Math.min(passed + 1, cards.length);
      const text = now.toLocaleString("fa-IR") + " از " + cards.length.toLocaleString("fa-IR");
      if (note.textContent !== text) note.textContent = text;
    };
    let waiting = 0;
    const later = () => { if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; count(); }); };
    row.addEventListener("scroll", later, { passive: true });
    new ResizeObserver(later).observe(row);
    new MutationObserver(later).observe(row, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "data-filter"] });
  }

  /* On phones a long list shows its first items and a button for the rest (data-more="4"). */
  function moreLists() {
    document.querySelectorAll("[data-more]").forEach((list) => {
      const first = Number(list.dataset.more), button = document.createElement("button");
      button.type = "button";
      button.className = "more-button";
      list.after(button);
      const fit = () => {
        [...list.children].forEach((item, i) => item.classList.toggle("is-more", i >= first));
        button.hidden = list.hasAttribute("data-all") || list.children.length <= first + 1;
        list.toggleAttribute("data-short", !button.hidden);
        button.textContent = "نمایش هر " + list.children.length.toLocaleString("fa-IR") + " مورد";
      };
      button.addEventListener("click", () => {
        list.setAttribute("data-all", "");
        fit();
        const item = list.children[first];
        if (!item) return;
        const next = item.querySelector("a[href],button") || item;
        if (next === item) item.tabIndex = -1;
        next.focus({ preventScroll: true });
      });
      fit();
      new MutationObserver(fit).observe(list, { childList: true });
    });
  }

  function lookHref(n) {
    const query = new URLSearchParams(location.search);
    query.set("look", n);
    return location.pathname + "?" + query;
  }
  function lookBar() {
    const bar = document.querySelector(".demo-bar");
    if (!looks.length || !bar || bar.querySelector(".look-bar")) return;
    const box = document.createElement("div");
    box.className = "look-bar";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "سبک طراحی");
    box.innerHTML = "<b>سبک</b>";
    looks.forEach((name, i) => {
      const a = document.createElement("a");
      a.href = lookHref(i + 1);
      a.innerHTML = "<i>" + "۱۲۳۴"[i] + "</i>";
      a.append(document.createElement("em"));
      a.lastChild.textContent = name;
      a.setAttribute("aria-label", "سبک " + "۱۲۳۴"[i] + "، " + name);
      if (String(i + 1) === root.dataset.look) a.setAttribute("aria-current", "true");
      a.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (a.hasAttribute("aria-current")) return;
        try { sessionStorage.setItem(lookKey, i + 1); } catch (err) { /* storage blocked */ }
        const wipe = document.createElement("div");
        wipe.className = "look-wipe"; wipe.textContent = name;
        document.body.append(wipe);
        // replace(): "back" still leaves the sample instead of walking through its looks.
        setTimeout(() => location.replace(lookHref(i + 1)), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520);
      });
      box.append(a);
    });
    bar.querySelector("span").replaceWith(box);
  }

  /* Before the footer: the other designs of this same site, as pictures. */
  function otherLooks() {
    const slug = (location.pathname.match(/showcase\/([a-z]+)/) || [])[1], foot = document.querySelector(".site-footer");
    if (!looks.length || framed || !slug || !foot) return;
    const band = document.createElement("section");
    band.className = "look-more";
    band.setAttribute("aria-label", "طراحی‌های دیگر همین سایت");
    band.innerHTML = "<h2>همین سایت، دو طراحی دیگر</h2><div></div>";
    looks.forEach((name, i) => {
      if (String(i + 1) === root.dataset.look) return;
      const a = document.createElement("a"), shot = document.createElement("img"), label = document.createElement("strong");
      a.href = lookHref(i + 1);
      shot.src = "../previews/" + slug + "-design-" + (i + 1) + ".webp"; shot.alt = ""; shot.loading = "lazy"; shot.width = 800; shot.height = 480;
      label.textContent = "سبک " + "۱۲۳۴"[i] + "، " + name;
      a.append(shot, label);
      a.addEventListener("click", () => { try { sessionStorage.setItem(lookKey, i + 1); } catch (e) { /* storage blocked */ } });
      band.lastChild.append(a);
    });
    const own = document.createElement("a");
    own.className = "look-more-own"; own.href = "../../demo/?business=" + slug + "&look=" + root.dataset.look;
    own.textContent = "اسم خودم را روی همین طراحی ببینم";
    band.append(own);
    foot.before(band);
    // The order card would cover these pictures.
    new IntersectionObserver(([e]) => root.classList.toggle("at-more", e.isIntersecting)).observe(band);
  }

  /* The builder (/demo/) shows a sample in a frame and types the visitor's own name into it. */
  const framed = window.top !== window.self;
  if (framed) root.classList.add("demo-framed");
  const brand = document.title.split("|")[0].trim();
  let spots;
  function putName(name) {
    if (!brand) return;
    if (!spots) {
      spots = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      // Some made-up names are also ordinary words (a wind tower, a pace): data-keep lists those phrases.
      const keep = (root.dataset.keep || "").split("|").filter(Boolean);
      const sign = ".site-header, .hero, footer";
      // The name without its kind ("سوسن" of "کلینیک سوسن"), when the text uses it alone.
      const short = root.dataset.short || brand;
      while (walk.nextNode()) {
        const node = walk.currentNode, box = node.parentElement;
        if (!node.data.includes(short) || box.closest("script, style") || keep.some((k) => node.data.includes(k))) continue;
        if (node.data.trim() === brand && !box.closest(sign)) continue;
        spots.push([node, node.data.split(brand).join("\u0001").split(short).join("\u0001"), node.data]);
      }
    }
    const own = String(name || "").trim().slice(0, 30);
    spots.forEach(([node, text, before]) => { node.data = own ? text.split("\u0001").join(own) : before; });
    root.toggleAttribute("data-named", Boolean(own));
    root.toggleAttribute("data-long-name", own.length > 12);
    fitNames();
  }
  /* The openings are drawn for the sample's own short name; a longer one gets smaller letters until it fits. */
  function fitNames() {
    const named = root.hasAttribute("data-named"), done = new Set();
    (spots || []).forEach(([node]) => {
      const el = node.parentElement && node.parentElement.closest("h1, h1 *, .hero__name, .hero-title");
      const hero = el && el.closest(".hero");
      if (!hero || done.has(el)) return;
      done.add(el);
      for (const p of ["font-size", "white-space", "line-height", "overflow-wrap", "max-width"]) el.style.removeProperty(p);
      if (!named) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const first = parseFloat(getComputedStyle(el).fontSize);
      const lead = hero.querySelector("p:not(.sr-only)"), room = () => Math.max(120, Math.min(innerWidth - 24, (el.closest(".container, .wrap, .shell, [class*=inner]") || hero).clientWidth));
      el.style.setProperty("white-space", "normal", "important");
      el.style.setProperty("max-width", "100%", "important");
      for (let size = first; size > 26; size *= 0.92) {
        el.style.setProperty("font-size", size + "px", "important");
        const box = range.getBoundingClientRect(), many = range.getClientRects().length > 1 || box.height > size * 2;
        if (many) el.style.setProperty("line-height", "1.3", "important"); else el.style.removeProperty("line-height");
        const now = range.getBoundingClientRect();
        if (now.left >= 6 && now.right <= innerWidth - 6 && now.width <= room() && now.height <= Math.max(innerHeight * 0.42, 150)) return;
      }
      el.style.setProperty("overflow-wrap", "anywhere", "important");
    });
  }
  let refit = 0;
  addEventListener("resize", () => { if (root.hasAttribute("data-named")) { clearTimeout(refit); refit = setTimeout(fitNames, 150); } });
  function listenForName() {
    if (!framed) return;
    addEventListener("message", (e) => {
      if (e.origin === location.origin && e.source === window.parent && e.data && e.data.type === "aisa-name") putName(e.data.name);
    });
    // Escape reaches the builder too, unless something of the sample's own is open.
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open], [data-nav-toggle][aria-expanded=true]")) window.parent.postMessage({ type: "aisa-escape" }, location.origin);
    });
    if (document.fonts) document.fonts.ready.then(fitNames);
    window.parent.postMessage({ type: "aisa-ready" }, location.origin);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (lockIfCopied()) { document.documentElement.classList.add("demo-open"); return; }
    const open = gate();
    if (open) document.documentElement.classList.add("demo-open");
    protect();
    if (open) { nudge(); backClosesDialogs(); }
    if (!document.querySelector(".demo-bar")) {
      const html = '<aside class="demo-bar" aria-label="نوار دمو"><a class="demo-bar-back" href="../../#work">همه‌ی نمونه‌ها</a><span>این یک سایت نمونه است؛ محتوا و اطلاعات تماس واقعی نیستند.</span><a class="demo-bar-order" href="../../#project-brief">مثل این را می‌خواهم</a></aside>';
      const skip = document.querySelector("body > .skip");
      if (skip) skip.insertAdjacentHTML("afterend", html);
      else document.body.insertAdjacentHTML("afterbegin", html);
    }

    flow();
    swipeRows();
    moreLists();
    lookBar();
    if (open) otherLooks();
    listenForName();
    const named = new URLSearchParams(location.search).get("name");
    if (named) putName(named);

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
