/* کاشانه: project gallery + lightbox, style finder, cost estimator, consultation form. */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const nf = new Intl.NumberFormat("fa-IR");
  const nf1 = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });
  const n = (v) => nf.format(v);
  const toLatin = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* Shared state the form can attach */
  const attachments = { style: null, estimate: null, mix: null };

  /* ================= Projects: filter + lightbox ================= */
  const PROJECTS = {
    elahieh: { year: "۱۴۰۴", area: "۱۴۰ متر", time: "۲۰ هفته", scope: "طراحی و اجرا", desc: "یک خانوادهٔ سه‌نفره که نشیمن را بیشتر از هر جای دیگر استفاده می‌کنند. دیوار بین آشپزخانه و نشیمن برداشته شد تا نور جنوب تا عمق خانه برسد و یک کاناپهٔ منحنی سفارشی، مرکز جمع‌شدن خانواده شد.", mats: ["تراورتن", "کتان", "گچ‌اندود", "بلوط روشن"] },
    cafe: { year: "۱۴۰۳", area: "۸۵ متر", time: "۱۴ هفته", scope: "طراحی و اجرا", desc: "کافه‌ای در یک کوچهٔ آرام که باید هم جای کتاب‌خواندن باشد و هم جای قرار. سه طاق، فضا را به سه حس جدا تقسیم می‌کند و پیشخوان ترکه‌ای چوبی، پشت صحنه را از دید پنهان می‌کند.", mats: ["کاشی سفالی", "ترکهٔ بلوط", "گچ‌اندود", "برنج"] },
    kitchen: { year: "۱۴۰۴", area: "۲۲ متر", time: "۸ هفته", scope: "بازسازی کامل", desc: "آشپزخانهٔ بستهٔ دههٔ شصت به آشپزخانه‌ای باز با جزیرهٔ مرمر تبدیل شد. کابینت‌های بلوط روشن تا سقف رفتند تا جای جاروبرقی و لوازم کوچک هم پنهان شود.", mats: ["بلوط روشن", "مرمر", "سرامیک دست‌ساز", "برنج مات"] },
    moodboard: { year: "۱۴۰۴", area: "۲۶۰ متر", time: "۹ هفته", scope: "فقط طراحی", desc: "خانه‌ای میان باغ زیتون که قرار بود با منظرهٔ بیرون رقابت نکند. پالت از خود باغ آمد: خاک، برگ زیتون، چوب و سنگ. اجرا را پیمانکار خود کارفرما از روی نقشه‌های اجرایی انجام داد.", mats: ["گچ زیتونی", "سفال", "تراورتن", "بلوط"] },
    boutique: { year: "۱۴۰۳", area: "۶۰ متر", time: "۱۰ هفته", scope: "طراحی و اجرا", desc: "بوتیک کوچک یک برند پوشاک ایرانی. رگال‌های برنجی، کمترین تعداد لباس را نمایش می‌دهند و آینهٔ قوسی بلند، اتاق پرو را به بخشی از ویترین تبدیل کرده است.", mats: ["برنج", "گچ‌اندود", "چوب گردو", "کتان"] },
    plan: { year: "۱۴۰۴", area: "۱۱۰ متر", time: "۱۶ هفته", scope: "بازسازی و تغییر پلان", desc: "دو دیوار غیرباربر برداشته شد و راهروی تاریک وسط خانه از بین رفت. نتیجه: یک فضای روز پیوسته و یک اتاق کار کوچک که قبلاً انباری بود.", mats: ["میکروسمنت", "بلوط", "کاشی سفالی", "کتان"] },
    studio: { year: "۱۴۰۵", area: "۱۸۰ متر", time: "در حال اجرا", scope: "طراحی و نظارت", desc: "خانهٔ پدری‌ای که قرار است برای نسل بعد بماند. در و پنجره‌های قدیمی چوبی مرمت می‌شوند و تأسیسات، عایق و آشپزخانه کاملاً نو می‌شود.", mats: ["چوب مرمت‌شده", "آجر", "گچ", "سنگ مرمریت"] },
    penthouse: { year: "۱۴۰۳", area: "۲۱۰ متر", time: "۲۴ هفته", scope: "طراحی و اجرا", desc: "پنت‌هاوسی با تراس بزرگ که داخل و بیرونش با یک متریال ادامه پیدا می‌کند. کف ترازوی سفارشی با تکه‌های سفال و سنگ زیتونی ساخته شد.", mats: ["ترازو سفارشی", "بلوط", "مرمر", "کتان زیتونی"] },
    lobby: { year: "۱۴۰۴", area: "۱۲۰ متر", time: "۷ هفته", scope: "فقط طراحی", desc: "لابی ساختمان اداری که باید در نگاه اول گرم و در عین حال رسمی باشد. دیوار ترکه‌ای چوب، صدا را می‌گیرد و حلقهٔ نوری بالای میز پذیرش، مسیر را از درِ ورودی نشان می‌دهد.", mats: ["ترکهٔ بلوط", "گچ", "سنگ تراورتن", "فلز رنگی"] },
  };

  const works = $("#works");
  const filterBtns = $$(".filter-btn");
  const items = $$(".work", works);

  filterBtns.forEach((btn) => {
    const key = btn.dataset.filter;
    const count = key === "all" ? items.length : items.filter((i) => i.dataset.cat === key).length;
    const c = btn.querySelector("[data-count]");
    if (c) c.textContent = n(count);
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      items.forEach((it) => {
        const show = key === "all" || it.dataset.cat === key;
        it.hidden = !show;
        if (show) { shown++; it.style.animation = "none"; void it.offsetWidth; it.style.animation = ""; }
      });
      works.dataset.filter = key;
      works.dataset.count = String(shown);
    });
  });

  const lb = $("#lightbox");
  let lbIndex = 0;
  const visibleItems = () => items.filter((i) => i.getClientRects().length);

  function fillLightbox(item) {
    const list = visibleItems();
    lbIndex = list.indexOf(item);
    const id = item.dataset.id;
    const p = PROJECTS[id];
    const media = $("[data-lb-media]", lb);
    media.textContent = "";
    const src = item.querySelector(".work-media img, .work-media svg");
    const clone = src.cloneNode(true);
    if (clone.tagName === "IMG") { clone.removeAttribute("loading"); clone.removeAttribute("srcset"); clone.removeAttribute("sizes"); clone.className = ""; clone.style.objectPosition = getComputedStyle(src).objectPosition; }
    media.className = "lb-media " + Array.from(item.querySelector(".work-media").classList).filter((c) => c.startsWith("tint-")).join(" ");
    media.append(clone);
    const pane = $(".lb-inner", lb); if (pane) pane.scrollTop = 0;
    $("[data-lb-cat]", lb).textContent = item.querySelector(".work-cat").textContent + " · " + p.year;
    $("[data-lb-title]", lb).textContent = item.querySelector(".work-title").textContent;
    $("[data-lb-desc]", lb).textContent = p.desc;
    const facts = $("[data-lb-facts]", lb);
    facts.textContent = "";
    [["متراژ", p.area], ["مدت", p.time], ["دامنهٔ کار", p.scope], ["سال", p.year]].forEach(([k, v]) => {
      const d = el("div"); d.append(el("dt", null, k), el("dd", null, v)); facts.append(d);
    });
    const mats = $("[data-lb-mats]", lb);
    mats.textContent = "";
    p.mats.forEach((m) => mats.append(el("li", null, m)));
    $("[data-lb-count]", lb).textContent = `${n(lbIndex + 1)} از ${n(list.length)}`;
  }

  items.forEach((it) => {
    it.querySelector(".work-btn").addEventListener("click", () => {
      fillLightbox(it);
      lb.showModal();
      lb.dataset.opener = it.dataset.id;
    });
  });
  function step(dir) {
    const list = visibleItems();
    const next = list[(lbIndex + dir + list.length) % list.length];
    fillLightbox(next);
  }
  lb.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lb]");
    if (b) {
      if (b.dataset.lb === "close") lb.close();
      else step(b.dataset.lb === "next" ? 1 : -1);
      return;
    }
    if (e.target === lb) lb.close();
  });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(-1); }
  });
  lb.addEventListener("close", () => {
    const list = visibleItems();
    const cur = list[lbIndex];
    if (cur) cur.querySelector(".work-btn").focus();
  });

  /* ================= Style finder ================= */
  const STYLES = {
    warm: {
      name: "مینیمالِ گرم",
      desc: "فضایی آرام با سطوح خلوت، چوب روشن و پارچه‌های طبیعی. همه‌چیز جای خودش را دارد و چشم روی بافت‌ها استراحت می‌کند؛ مناسب کسی که شلوغی روزمره را پشت در می‌گذارد.",
      palette: [["#ece3d5", "کتان"], ["#d8bb92", "بلوط روشن"], ["#b8ad9e", "سنگ گرم"], ["#9a9a74", "زیتون کم‌رنگ"], ["#3b3632", "زغالی"]],
      mats: ["بلوط روشن", "کتان طبیعی", "میکروسمنت", "حصیر", "سرامیک مات"],
    },
    med: {
      name: "مدیترانه‌ایِ خاکی",
      desc: "دیوارهای گچی گرم، قوس‌های نرم و رنگ خاک و سفال. نور آفتاب بخشی از طراحی است و سایه‌ها روی سطوح بازی می‌کنند؛ مناسب خانه‌ای که مهمان زیاد دارد.",
      palette: [["#f3ece1", "گچ گرم"], ["#dccbb0", "تراورتن"], ["#c8754f", "سفال"], ["#6b6f45", "زیتونی"], ["#7b8c94", "آبی دودی"]],
      mats: ["تراورتن", "کاشی سفالی", "گچ‌اندود", "کتان", "چوب کهنه"],
    },
    persian: {
      name: "ایرانیِ معاصر",
      desc: "ریشه در خانه‌های قدیمی ایرانی، با زبان امروز: آجر و کاشی دست‌ساز، چوب گردو و رنگ‌های عمیق. طاقچه و نورگیر جای تزیین‌های اضافه را می‌گیرند.",
      palette: [["#efe3cc", "کرم"], ["#a5543a", "آجری"], ["#2f7f7a", "فیروزه‌ای"], ["#5e3d28", "گردو"], ["#c9a25e", "طلایی"]],
      mats: ["کاشی دست‌ساز", "آجر", "گردو", "برنج", "فرش دستباف"],
    },
    mid: {
      name: "مدرنِ کلاسیک",
      desc: "مبلمان با پایه‌های باریک، خطوط تمیز و چند رنگ جسور در کنار چوب تیره. فضایی با شخصیت که با گذر زمان کهنه نمی‌شود؛ مناسب کسی که به اشیای خاص علاقه دارد.",
      palette: [["#efe6d6", "کرم"], ["#6a4630", "گردو"], ["#c89b3c", "خردلی"], ["#3f5a45", "سبز جنگلی"], ["#2b2520", "زغالی"]],
      mats: ["گردو", "مخمل", "برنج مات", "ترازو", "چرم"],
    },
  };

  const svg = (inner, vb = "0 0 200 116") => '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + inner + "</svg>";
  const chips = (cols) => '<span class="chips">' + cols.map((c) => '<span style="background:' + c + '"></span>').join("") + "</span>";

  const V = {
    floorOak: svg('<rect width="200" height="116" fill="#d6b384"/>' + [0, 1, 2, 3, 4, 5].map((i) => '<rect y="' + (i * 20) + '" width="200" height="1.5" fill="#a98458"/><rect x="' + ((i * 67) % 160 + 20) + '" y="' + (i * 20) + '" width="1.5" height="20" fill="#a98458"/>').join("") + '<path d="M0 30c60-6 120 8 200-4M0 72c70 6 130-10 200 2" stroke="#c49f6f" fill="none"/>'),
    floorTrav: svg('<rect width="200" height="116" fill="#e3d4bb"/><path d="M0 58h200M100 0v116M50 58v58M150 0v58" stroke="#f3ebde" stroke-width="2.5"/><g fill="#cdb995"><ellipse cx="40" cy="22" rx="10" ry="2.5"/><ellipse cx="150" cy="84" rx="12" ry="3"/><ellipse cx="120" cy="30" rx="6" ry="2"/><ellipse cx="70" cy="92" rx="8" ry="2"/></g>'),
    floorTile: svg('<rect width="200" height="116" fill="#efe3cc"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map((x) => [0, 1, 2, 3].map((y) => '<g transform="translate(' + (x * 30 - 5) + " " + (y * 30 - 2) + ')"><rect width="28" height="28" fill="' + ((x + y) % 2 ? "#a5543a" : "#b9654a") + '"/><path d="M14 4l10 10-10 10L4 14z" fill="#2f7f7a"/><circle cx="14" cy="14" r="3" fill="#efe3cc"/></g>').join("")).join("")),
    floorHerring: svg('<rect width="200" height="116" fill="#5e3d28"/>' + Array.from({ length: 14 }, (_, i) => '<path d="M' + (i * 16 - 20) + ' 116l40-40M' + (i * 16 - 20) + ' 76l40-40M' + (i * 16 - 20) + ' 36l40-40" stroke="#7a5238" stroke-width="7"/>').join("") + Array.from({ length: 14 }, (_, i) => '<path d="M' + (i * 16) + ' 116l-20-20M' + (i * 16) + ' 76l-20-20M' + (i * 16) + ' 36l-20-20" stroke="#4a2f1f" stroke-width="1.5"/>').join("")),
    sofaLow: svg('<rect width="200" height="116" fill="#ece3d5"/><rect y="94" width="200" height="22" fill="#dccdb6"/><rect x="40" y="62" width="120" height="30" rx="3" fill="#d2c5b1"/><rect x="40" y="52" width="120" height="14" rx="3" fill="#c3b49c"/><rect x="46" y="92" width="108" height="4" fill="#a98458"/><rect x="164" y="76" width="22" height="18" fill="#a98458"/>'),
    sofaCurve: svg('<rect width="200" height="116" fill="#f3ece1"/><rect y="94" width="200" height="22" fill="#e3d4bb"/><path d="M36 94c0-34 20-44 64-44s64 10 64 44z" fill="#c8754f"/><path d="M48 94c0-18 14-24 52-24s52 6 52 24z" fill="#d68b67"/><circle cx="178" cy="84" r="10" fill="#dccbb0"/>'),
    sofaFloor: svg('<rect width="200" height="116" fill="#efe3cc"/><rect y="88" width="200" height="28" fill="#a5543a"/><g fill="#2f7f7a"><rect x="20" y="78" width="160" height="12" rx="6"/></g><g fill="#c9a25e"><rect x="26" y="50" width="30" height="30" rx="8"/><rect x="62" y="50" width="30" height="30" rx="8"/><rect x="98" y="50" width="30" height="30" rx="8"/><rect x="134" y="50" width="30" height="30" rx="8"/></g><path d="M20 100h160" stroke="#efe3cc" stroke-dasharray="4 4"/>'),
    sofaMid: svg('<rect width="200" height="116" fill="#efe6d6"/><rect y="98" width="200" height="18" fill="#dcceb6"/><rect x="40" y="58" width="96" height="26" rx="4" fill="#3f5a45"/><rect x="40" y="44" width="96" height="18" rx="4" fill="#4d6b53"/><path d="M48 84l-6 16M128 84l6 16" stroke="#6a4630" stroke-width="3"/><circle cx="164" cy="70" r="14" fill="#c89b3c"/><path d="M164 84v16M156 100h16" stroke="#6a4630" stroke-width="2.5"/>'),
    lightDiffuse: svg('<rect width="200" height="116" fill="#e9e0d1"/><rect x="40" y="10" width="120" height="96" fill="#fbf6ee"/>' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<path d="M' + (46 + i * 17) + ' 10c4 30-4 60 0 96" stroke="#e3d8c6" stroke-width="5" fill="none"/>').join("") + '<rect x="34" y="6" width="132" height="4" fill="#a98458"/>'),
    lightSun: svg('<rect width="200" height="116" fill="#f3ece1"/><path d="M0 116L70 40h40L60 116z" fill="#f7dcae" opacity=".8"/><path d="M80 116L140 40h30L130 116z" fill="#f7dcae" opacity=".8"/><path d="M120 0v40a20 20 0 0 1 40 0V0" fill="#dccbb0"/><rect y="100" width="200" height="16" fill="#c8754f" opacity=".5"/>'),
    lightOrsi: svg('<rect width="200" height="116" fill="#5e3d28"/><g transform="translate(50 8)"><rect width="100" height="100" fill="#efe3cc"/>' + [0, 1, 2, 3].map((x) => [0, 1, 2, 3].map((y) => '<rect x="' + (4 + x * 24) + '" y="' + (4 + y * 24) + '" width="20" height="20" fill="' + ["#2f7f7a", "#c9a25e", "#a5543a", "#5f9ea0"][(x + y * 2) % 4] + '" opacity=".85"/>').join("")).join("") + "</g>"),
    lightBrass: svg('<rect width="200" height="116" fill="#2b2520"/><path d="M100 0v40M60 0v30M140 0v30" stroke="#c89b3c" stroke-width="1.5"/><circle cx="100" cy="50" r="12" fill="#c89b3c"/><circle cx="60" cy="38" r="9" fill="#c89b3c"/><circle cx="140" cy="38" r="9" fill="#c89b3c"/><path d="M70 38h60" stroke="#c89b3c" stroke-width="1.5"/><ellipse cx="100" cy="100" rx="60" ry="10" fill="#c89b3c" opacity=".15"/>'),
    detailFlush: svg('<rect width="200" height="116" fill="#d8bb92"/><path d="M50 0v116M100 0v116M150 0v116" stroke="#c4a276" stroke-width="1.5"/><rect x="96" y="40" width="1.5" height="36" fill="#3b3632"/><rect x="102" y="40" width="1.5" height="36" fill="#3b3632"/>'),
    detailNiche: svg('<rect width="200" height="116" fill="#efe6d8"/><path d="M40 116V50a26 26 0 0 1 52 0v66z" fill="#dccbb0"/><path d="M118 90V54a18 18 0 0 1 36 0v36z" fill="#e3d4bb"/><circle cx="136" cy="80" r="8" fill="#c8754f"/><path d="M66 116c0-18 4-26 0-40" stroke="#6b6f45" stroke-width="2" fill="none"/>'),
    detailTile: svg('<rect width="200" height="116" fill="#2f7f7a"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map((x) => [0, 1, 2, 3].map((y) => '<g transform="translate(' + (x * 28) + " " + (y * 30) + ')"><circle cx="14" cy="15" r="10" fill="none" stroke="#efe3cc" stroke-width="1.5"/><path d="M14 5l3 10-3 10-3-10z" fill="#c9a25e"/></g>').join("")).join("")),
    detailVelvet: svg('<rect width="200" height="116" fill="#3f5a45"/><path d="M0 70c40-30 80 20 120-6s60-30 80-10v62H0z" fill="#4d6b53"/><rect x="88" y="24" width="24" height="66" rx="12" fill="#c89b3c"/><rect x="94" y="30" width="12" height="54" rx="6" fill="#e0b85a"/>'),
  };

  const QUESTIONS = [
    { q: "کدام پالت رنگ را بیشتر دوست دارید؟", opts: [
      { label: "کتان و بلوط", vis: chips(["#ece3d5", "#d8bb92", "#b8ad9e", "#3b3632"]), s: { warm: 3, mid: 1 } },
      { label: "خاک و سفال", vis: chips(["#f3ece1", "#dccbb0", "#c8754f", "#6b6f45"]), s: { med: 3, warm: 1 } },
      { label: "آجری و فیروزه‌ای", vis: chips(["#efe3cc", "#a5543a", "#2f7f7a", "#c9a25e"]), s: { persian: 3, med: 1 } },
      { label: "گردو و خردلی", vis: chips(["#efe6d6", "#6a4630", "#c89b3c", "#3f5a45"]), s: { mid: 3, persian: 1 } },
    ] },
    { q: "روی کدام کف دوست دارید پابرهنه راه بروید؟", opts: [
      { label: "پارکت بلوط روشن", vis: V.floorOak, s: { warm: 3 } },
      { label: "سنگ تراورتن", vis: V.floorTrav, s: { med: 3, warm: 1 } },
      { label: "کاشی نقش‌دار", vis: V.floorTile, s: { persian: 3 } },
      { label: "جناغی گردو", vis: V.floorHerring, s: { mid: 3, persian: 1 } },
    ] },
    { q: "کدام نشیمن بیشتر شبیه شماست؟", opts: [
      { label: "کوتاه و ساده", vis: V.sofaLow, s: { warm: 3 } },
      { label: "منحنی و نرم", vis: V.sofaCurve, s: { med: 3, mid: 1 } },
      { label: "نشیمن با پشتی", vis: V.sofaFloor, s: { persian: 3 } },
      { label: "پایه‌های باریک چوبی", vis: V.sofaMid, s: { mid: 3 } },
    ] },
    { q: "نور خانه‌تان در عصر چه حالی داشته باشد؟", opts: [
      { label: "پخش از پشت پردهٔ کتان", vis: V.lightDiffuse, s: { warm: 3, med: 1 } },
      { label: "آفتاب و سایهٔ قوس", vis: V.lightSun, s: { med: 3 } },
      { label: "رنگی از پشت ارسی", vis: V.lightOrsi, s: { persian: 3 } },
      { label: "آویزهای برنجی", vis: V.lightBrass, s: { mid: 3 } },
    ] },
    { q: "اگر فقط یک جزئیات انتخاب کنید؟", opts: [
      { label: "درز صاف، دستگیرهٔ پنهان", vis: V.detailFlush, s: { warm: 3 } },
      { label: "طاقچه و قوس", vis: V.detailNiche, s: { med: 3, persian: 1 } },
      { label: "کاشی دست‌ساز", vis: V.detailTile, s: { persian: 3 } },
      { label: "مخمل و برنج", vis: V.detailVelvet, s: { mid: 3 } },
    ] },
  ];

  const quiz = $("[data-quiz]");
  const qForm = $("[data-quiz-form]", quiz);
  const qOptions = $("[data-quiz-options]", quiz);
  const qQuestion = $("[data-quiz-question]", quiz);
  const qCount = $("[data-quiz-count]", quiz);
  const qBack = $("[data-quiz-back]", quiz);
  const qNext = $("[data-quiz-next]", quiz);
  const qHint = $("[data-quiz-hint]", quiz);
  const qBar = $("[data-quiz-bar]", quiz);
  const qResult = $("[data-quiz-result]", quiz);
  const qDots = $("[data-quiz-dots]");
  const answers = new Array(QUESTIONS.length).fill(null);
  let qi = 0;

  QUESTIONS.forEach(() => qDots.append(el("li")));

  function renderQuestion(focus) {
    const Q = QUESTIONS[qi];
    qCount.textContent = `پرسش ${n(qi + 1)} از ${n(QUESTIONS.length)}`;
    qQuestion.textContent = Q.q;
    qOptions.textContent = "";
    Q.opts.forEach((o, i) => {
      const label = el("label", "q-opt");
      const input = el("input");
      input.type = "radio"; input.name = "q" + qi; input.value = String(i);
      if (answers[qi] === i) input.checked = true;
      const card = el("span", "q-card");
      const vis = el("span", "q-visual");
      vis.innerHTML = o.vis;
      const lab = el("span", "q-label");
      lab.append(el("span", null, o.label), el("span", "q-tick"));
      card.append(vis, lab);
      label.append(input, card);
      qOptions.append(label);
    });
    qBack.disabled = qi === 0;
    qNext.textContent = qi === QUESTIONS.length - 1 ? "دیدن نتیجه" : "بعدی";
    qHint.textContent = "";
    qBar.style.width = (qi / QUESTIONS.length) * 100 + "%";
    $$("li", qDots).forEach((d, i) => { d.classList.toggle("is-done", i < qi); d.classList.toggle("is-current", i === qi); });
    if (focus) { qQuestion.focus({ preventScroll: true }); window.reveal(quiz); }
  }

  qOptions.addEventListener("change", (e) => {
    answers[qi] = Number(e.target.value);
    qHint.textContent = "";
  });
  qBack.addEventListener("click", () => { if (qi > 0) { qi--; renderQuestion(true); } });
  qForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (answers[qi] == null) { qHint.textContent = "یکی از گزینه‌ها را انتخاب کنید."; const f = qOptions.querySelector("input"); if (f) f.focus(); return; }
    if (qi < QUESTIONS.length - 1) { qi++; renderQuestion(true); }
    else showResult();
  });

  function boardSVG(p) {
    const c = p.palette.map((x) => x[0]);
    return '<svg viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="400" height="460" fill="' + c[0] + '"/>' +
      '<path d="M50 420V200a90 90 0 0 1 180 0v220z" fill="' + c[2] + '"/>' +
      '<rect x="250" y="70" width="110" height="150" fill="' + c[3] + '"/>' +
      '<rect x="250" y="236" width="110" height="184" fill="' + c[1] + '"/>' +
      '<circle cx="140" cy="350" r="58" fill="' + c[1] + '" stroke="' + c[0] + '" stroke-width="6"/>' +
      '<rect x="70" y="60" width="120" height="12" fill="' + c[4] + '"/>' +
      '<rect x="70" y="84" width="80" height="12" fill="' + c[4] + '" opacity=".5"/>' +
      '<circle cx="305" cy="145" r="22" fill="' + c[0] + '" opacity=".85"/></svg>';
  }

  function showResult() {
    const score = { warm: 0, med: 0, persian: 0, mid: 0 };
    answers.forEach((a, i) => { const s = QUESTIONS[i].opts[a].s; for (const k in s) score[k] += s[k]; });
    const ranked = Object.keys(score).sort((a, b) => score[b] - score[a]);
    const top = ranked[0], second = ranked[1];
    const p = STYLES[top];
    const pct = Math.round((score[top] / (QUESTIONS.length * 3)) * 100);
    $("[data-result-board]", quiz).innerHTML = boardSVG(p);
    $("[data-result-title]", quiz).textContent = p.name;
    $("[data-result-desc]", quiz).textContent = p.desc;
    const pal = $("[data-result-palette]", quiz); pal.textContent = "";
    p.palette.forEach(([hex, name]) => { const li = el("li"); const sw = el("span", "sw"); sw.style.background = hex; li.append(sw, el("span", null, name)); pal.append(li); });
    const mats = $("[data-result-materials]", quiz); mats.textContent = "";
    p.mats.forEach((m) => mats.append(el("li", null, m)));
    $("[data-result-match]", quiz).textContent = `هم‌خوانی با این سبک: ${n(Math.min(pct, 100))}٪ · سبک نزدیک بعدی: ${STYLES[second].name}`;
    qForm.hidden = true;
    qResult.hidden = false;
    qBar.style.width = "100%";
    $$("li", qDots).forEach((d) => { d.classList.add("is-done"); d.classList.remove("is-current"); });
    $("[data-result-title]", quiz).focus({ preventScroll: true });
    window.reveal(qResult);
    qResult.dataset.style = p.name;
  }

  $("[data-quiz-restart]", quiz).addEventListener("click", () => {
    answers.fill(null); qi = 0; qResult.hidden = true; qForm.hidden = false; renderQuestion(true);
  });
  $("[data-result-use]", quiz).addEventListener("click", () => {
    attachments.style = `سبک‌یاب: ${qResult.dataset.style}`;
    renderAttachments();
    toast("نتیجهٔ سبک‌یاب به فرم مشاوره پیوست شد.");
  });
  renderQuestion(false);

  /* ================= Estimator ================= */
  const estForm = $("[data-est-form]");
  const area = $("#est-area");
  const RATES = {
    design: { eco: 0.6e6, std: 0.9e6, lux: 1.4e6 },
    build: { eco: 9e6, std: 15e6, lux: 26e6 },
    furn: { eco: 3e6, std: 6e6, lux: 12e6 },
  };
  const TYPE = { apartment: { d: 1, b: 1 }, villa: { d: 1.12, b: 1.1 }, commercial: { d: 1.08, b: 0.95 } };
  const TYPE_LABEL = { apartment: "آپارتمان", villa: "ویلا و خانه‌باغ", commercial: "تجاری و اداری" };
  const FINISH_LABEL = { eco: "اقتصادی", std: "استاندارد", lux: "ممتاز" };
  const PART_COLORS = ["#fff6ef", "#e6b49a", "#6b2c1a"];

  function money(v) {
    if (v >= 1e9) return { num: nf1.format(Math.round(v / 1e8) / 10), unit: "میلیارد" };
    return { num: n(Math.round(v / 1e7) * 10), unit: "میلیون" };
  }
  function rangeText(lo, hi) {
    const a = money(lo), b = money(hi);
    if (a.unit === b.unit) return { big: `${a.num} تا ${b.num}`, small: `${a.unit} تومان` };
    return { big: `${a.num} ${a.unit} تا ${b.num}`, small: `${b.unit} تومان` };
  }

  let lastEstimate = "";
  function estimate() {
    const fd = new FormData(estForm);
    const type = fd.get("type"), scope = fd.get("scope"), finish = fd.get("finish"), furn = fd.get("furniture") === "1";
    const m2 = Number(area.value);
    const t = TYPE[type];
    const design = RATES.design[finish] * t.d * m2;
    const build = scope === "build" ? RATES.build[finish] * t.b * m2 : 0;
    const furniture = furn ? RATES.furn[finish] * m2 : 0;
    const total = design + build + furniture;
    const lo = total * 0.88, hi = total * 1.15;
    const r = rangeText(lo, hi);
    const rangeEl = $("[data-est-range]");
    rangeEl.textContent = r.big;
    rangeEl.append(el("small", null, r.small));
    $("[data-est-per]").textContent = `حدود ${n(Math.round(total / m2 / 1e5) / 10)} میلیون تومان برای هر متر مربع`;

    const dW = 3 + Math.ceil(m2 / 40) + (finish === "lux" ? 2 : 0);
    $("[data-est-design]").textContent = `${n(dW)} تا ${n(dW + 2)} هفته`;
    if (scope === "build") {
      const bW = Math.round(6 + (m2 / 12) * { eco: 0.8, std: 1, lux: 1.3 }[finish]);
      $("[data-est-build]").textContent = `${n(bW)} تا ${n(Math.round(bW * 1.25))} هفته`;
    } else {
      $("[data-est-build]").textContent = "با پیمانکار شما";
    }

    const parts = [["طراحی", design], ["اجرا و متریال", build], ["مبلمان و دکور", furniture]].filter((p) => p[1] > 0);
    const bar = $("[data-est-bar]"), legend = $("[data-est-legend]");
    bar.textContent = ""; legend.textContent = "";
    parts.forEach(([name, v], i) => {
      const s = el("span"); s.style.width = (v / total) * 100 + "%"; s.style.background = PART_COLORS[i]; bar.append(s);
      const li = el("li"); const dot = el("i"); dot.style.background = PART_COLORS[i];
      li.append(dot, document.createTextNode(`${name} ${n(Math.round((v / total) * 100))}٪`)); legend.append(li);
    });

    const pct = ((m2 - area.min) / (area.max - area.min)) * 100;
    area.style.setProperty("--p", pct + "%");
    const areaTxt = `${n(m2)} متر مربع`;
    $("[data-area-out]").textContent = areaTxt;
    area.setAttribute("aria-valuetext", areaTxt);

    lastEstimate = { type, m2, text: `برآورد: ${TYPE_LABEL[type]}، ${n(m2)} متر، ${scope === "build" ? "طراحی و اجرا" : "فقط طراحی"}، سطح ${FINISH_LABEL[finish]} (${r.big} ${r.small})` };
  }
  estForm.addEventListener("input", estimate);
  estForm.addEventListener("change", estimate);
  estimate();

  $("[data-est-send]").addEventListener("click", () => {
    attachments.estimate = lastEstimate.text;
    const typeSel = $("#c-type");
    if (!typeSel.value) typeSel.value = lastEstimate.type;
    const areaIn = $("#c-area");
    if (!areaIn.value) areaIn.value = n(lastEstimate.m2);
    renderAttachments();
    toast("برآورد به فرم مشاوره پیوست شد.");
  });

  /* ================= Materials strip ================= */
  const track = $("[data-strip-track]");
  const prev = $('[data-strip="prev"]'), next = $('[data-strip="next"]');
  const stepPx = () => { const card = $(".mat", track); return card ? (card.offsetWidth + 20) * 2 : 400; };
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  // Right to left, scrollLeft goes from 0 to negative values as we move forward.
  const ahead = getComputedStyle(track).direction === "rtl" ? -1 : 1;
  next.addEventListener("click", () => track.scrollBy({ left: ahead * stepPx(), behavior: smooth() }));
  prev.addEventListener("click", () => track.scrollBy({ left: -ahead * stepPx(), behavior: smooth() }));
  function updateStrip() {
    const max = track.scrollWidth - track.clientWidth;
    const pos = Math.abs(track.scrollLeft);
    prev.disabled = pos < 4;
    next.disabled = pos > max - 4;
  }
  track.addEventListener("scroll", updateStrip, { passive: true });
  window.addEventListener("resize", updateStrip);
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: ahead * stepPx() / 2, behavior: smooth() }); }
    if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: -ahead * stepPx() / 2, behavior: smooth() }); }
  });
  updateStrip();

  /* ================= Consultation form ================= */
  const form = $("[data-consult-form]");
  const done = $("[data-done]");
  const daysHost = $("[data-days]");
  const dayHint = $("[data-day-hint]");
  const fmtWeek = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "short" });
  const fmtDay = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric" });
  const fmtMonth = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "short" });
  const fmtParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fmtLong = { format: (d) => { const o = {}; fmtParts.formatToParts(d).forEach((x) => { o[x.type] = x.value; }); return o.weekday + " " + o.day + " " + o.month + " " + o.year; } };
  const dayMap = {};

  (function buildDays() {
    const d = new Date(); d.setHours(12, 0, 0, 0);
    let added = 0;
    while (added < 8) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() === 5) continue; // Friday: studio closed
      const key = d.toISOString().slice(0, 10);
      dayMap[key] = new Date(d);
      const label = el("label", "day");
      const input = el("input"); input.type = "radio"; input.name = "day"; input.value = key;
      const span = el("span");
      span.append(el("small", null, fmtWeek.format(d)), el("b", null, fmtDay.format(d)), el("small", null, fmtMonth.format(d)));
      label.append(input, span);
      daysHost.append(label);
      added++;
    }
  })();
  daysHost.addEventListener("change", (e) => {
    dayHint.textContent = fmtLong.format(dayMap[e.target.value]);
    setError("day", "");
  });

  function renderAttachments() {
    const box = $("[data-attach]"), list = $("[data-attach-list]");
    list.textContent = "";
    Object.keys(attachments).forEach((k) => {
      if (!attachments[k]) return;
      const li = el("li"); li.append(el("span", null, attachments[k]));
      const rm = el("button", null, "حذف"); rm.type = "button"; rm.setAttribute("aria-label", `حذف پیوست ${k === "style" ? "سبک‌یاب" : "برآورد"}`);
      rm.addEventListener("click", () => { attachments[k] = null; renderAttachments(); });
      li.append(rm); list.append(li);
    });
    box.hidden = !list.children.length;
  }

  function setError(name, msg) {
    const p = form.querySelector('[data-error="' + name + '"]');
    const field = name === "day" ? daysHost : form.elements[name];
    if (p) { p.textContent = msg; p.hidden = !msg; if (!p.id) p.id = "err-" + name; }
    if (field && field.setAttribute) {
      if (msg) { field.setAttribute("aria-invalid", "true"); field.setAttribute("aria-describedby", p.id); }
      else { field.removeAttribute("aria-invalid"); field.removeAttribute("aria-describedby"); }
    }
    return !msg;
  }

  const validators = {
    name: () => (form.elements.name.value.trim().length < 3 ? "نام را کامل بنویسید." : ""),
    phone: () => {
      const v = toLatin(form.elements.phone.value).replace(/[\s-]/g, "");
      if (!v) return "شمارهٔ موبایل را وارد کنید.";
      return /^(\+98|0098|0)?9\d{9}$/.test(v) ? "" : "شمارهٔ موبایل معتبر نیست؛ مثلاً ۰۹۱۲۱۲۳۴۵۶۷.";
    },
    type: () => (form.elements.type.value ? "" : "نوع پروژه را انتخاب کنید."),
    area: () => {
      const raw = toLatin(form.elements.area.value).trim();
      if (!raw) return "";
      const v = Number(raw);
      return Number.isFinite(v) && v >= 10 && v <= 5000 ? "" : "متراژ را به عدد بنویسید (بین ۱۰ تا ۵۰۰۰).";
    },
    day: () => (form.querySelector('input[name="day"]:checked') ? "" : "یک روز را برای جلسه انتخاب کنید."),
  };

  ["name", "phone", "type", "area"].forEach((k) => {
    const f = form.elements[k];
    f.addEventListener("blur", () => { if (f.value) setError(k, validators[k]()); });
    f.addEventListener("input", () => { if (f.getAttribute("aria-invalid")) setError(k, validators[k]()); });
  });
  form.elements.phone.addEventListener("input", (e) => {
    const t = e.target, pos = t.selectionStart;
    const v = t.value.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    if (v !== t.value) { t.value = v; t.setSelectionRange(pos, pos); }
  });
  form.elements.area.addEventListener("input", (e) => {
    const t = e.target; const v = t.value.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    if (v !== t.value) t.value = v;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(validators).forEach((k) => {
      const ok = setError(k, validators[k]());
      if (!ok && !first) first = k === "day" ? form.querySelector('input[name="day"]') : form.elements[k];
    });
    if (first) { first.focus(); toast("چند مورد را بررسی کنید."); return; }

    const fd = new FormData(form);
    const dayKey = fd.get("day");
    const summary = [
      ["نام", fd.get("name").trim()],
      ["نوع پروژه", form.elements.type.selectedOptions[0].textContent],
      ["زمان", fmtLong.format(dayMap[dayKey]) + "، " + fd.get("slot")],
      ["محل", fd.get("place")],
    ];
    if (attachments.style) summary.push(["پیوست", attachments.style.replace("سبک‌یاب: ", "سبک ")]);
    if (attachments.estimate) summary.push(["پیوست", "برآورد هزینه"]);
    const dl = $("[data-done-summary]"); dl.textContent = "";
    summary.forEach(([k, v]) => { const d = el("div"); d.append(el("dt", null, k), el("dd", null, v)); dl.append(d); });
    const phone = toLatin(fd.get("phone")).replace(/\D/g, "").slice(-10);
    $("[data-done-text]").textContent = `هماهنگ‌کنندهٔ استودیو تا پایان همین روز کاری با شمارهٔ ${n(0)}${phone.replace(/\d/g, (d) => n(Number(d)))} تماس می‌گیرد تا وقت جلسه را قطعی کند.`;
    form.hidden = true; done.hidden = false;
    $("[data-done-title]").focus({ preventScroll: true });
    window.reveal(done);
  });

  $("[data-reset]").addEventListener("click", () => {
    form.reset();
    Object.keys(validators).forEach((k) => setError(k, ""));
    dayHint.textContent = "";
    attachments.style = attachments.estimate = attachments.mix = null;
    renderAttachments();
    done.hidden = true; form.hidden = false;
    form.elements.name.focus({ preventScroll: true });
    window.reveal(form);
  });

  /* ---------- Three designs, three openings ---------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  ({ 1: room, 2: samples, 3: draft })[document.documentElement.dataset.look || 1]();

  /* اتاق من: a small room in real 3D; the visitor paints the wall, picks the sofa and turns the light on. */
  function room() {
    const box = $("#room"), panel = $("#paint"), side = Math.PI / 2;
    const WALLS = [["سبز سدری", "#a9c3ae"], ["آجری", "#d98a68"], ["زرد خردلی", "#e6b952"], ["آبی مه", "#a9c0d6"], ["سفید گچی", "#ece8e0"]];
    const SOFAS = [["نارنجی", "#e2622b"], ["سبز تیره", "#2c5a48"], ["سرمه‌ای", "#2c3f6b"], ["کرم", "#eadfce"], ["ارغوانی", "#7a3350"]];
    const lin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 1.15));
    const paint = (hex) => ({ now: lin(hex), goal: lin(hex) });
    const wall = paint(WALLS[0][1]), sofa = paint(SOFAS[0][1]), sun = { now: 1, goal: 1 };
    const all = { at: [0, 0, 0], turn: [0, 0, 0] }, F = -1.5;
    const W = { in: all, rough: 0.95 }, S = { in: all, rough: 0.85 }, wood = { in: all, color: "#9a6a42", rough: 0.55 }, brass = { in: all, color: "#dba94f", metal: 0.95, rough: 0.22 };
    const back = { ...W, box: [6.6, 3.9, 0.14], r: 0.03, at: [0, F + 1.95, -2.2] }, left = { ...W, box: [0.14, 3.9, 4.6], r: 0.03, at: [-3.3, F + 1.95, 0] };
    const pane = { in: all, box: [1.5, 1.9, 0.06], r: 0.02, at: [-1.55, F + 2.35, -2.1], color: "#fff6dc", glow: 0.75, rough: 1 };
    const patch = { in: all, box: [1.5, 0.012, 1.9], r: 0.005, at: [-0.7, F + 0.085, 0.1], turn: [0, 0.3, 0], color: "#fff0c4", glow: 0.5, alpha: 0.42, rough: 1 };
    const seat = [{ ...S, box: [2.7, 0.5, 1.1], r: 0.2, at: [0.75, F + 0.42, -1.15] }, { ...S, box: [2.7, 0.85, 0.42], r: 0.2, at: [0.75, F + 0.85, -1.62] }, { ...S, box: [0.42, 0.72, 1.12], r: 0.2, at: [-0.72, F + 0.52, -1.13] }, { ...S, box: [0.42, 0.72, 1.12], r: 0.2, at: [2.22, F + 0.52, -1.13] }];
    const ball = (r, k = 1) => Array.from({ length: 15 }, (_, i) => { const a = -side + (i / 14) * Math.PI; return [r * Math.cos(a), r * k * Math.sin(a)]; });
    const bulb = { in: all, lathe: ball(0.13), at: [0.9, F + 2.42, 0.35], color: "#fff3cf", glow: 0.2, rough: 1 };
    const parts = [
      { in: all, box: [6.6, 0.14, 4.6], r: 0.03, at: [0, F, 0], color: "#d9b88e", rough: 0.6 }, back, left, pane, patch, ...seat, bulb,
      { in: all, box: [1.72, 0.1, 0.12], r: 0.02, at: [-1.55, F + 1.36, -2.08], color: "#fffaf0", rough: 0.7 }, { in: all, box: [1.72, 0.1, 0.12], r: 0.02, at: [-1.55, F + 3.34, -2.08], color: "#fffaf0", rough: 0.7 },
      ...[-2.36, -1.55, -0.74].map((x) => ({ in: all, box: [0.09, 2, 0.12], r: 0.02, at: [x, F + 2.35, -2.08], color: "#fffaf0", rough: 0.7 })), { in: all, box: [1.6, 0.07, 0.1], r: 0.02, at: [-1.55, F + 2.55, -2.07], color: "#fffaf0", rough: 0.7 },
      { in: all, lathe: [[0, 0], [1.55, 0], [1.58, 0.015], [1.55, 0.03], [0, 0.03]], at: [0.7, F + 0.08, 0.35], color: "#f6efe2", rough: 1 }, { in: all, lathe: [[1.22, 0], [1.3, 0.004]], at: [0.7, F + 0.112, 0.35], color: "#e2622b", rough: 1 },
      { ...wood, lathe: [[0, 0.44], [0.68, 0.44], [0.72, 0.48], [0.72, 0.52], [0.68, 0.56], [0, 0.56]], at: [0.75, F + 0.1, 0.3] }, { ...wood, lathe: [[0.34, 0], [0.24, 0.1], [0.2, 0.44]], at: [0.75, F + 0.1, 0.3] },
      { in: all, lathe: [[0, 0], [0.1, 0], [0.15, 0.1], [0.12, 0.22], [0.07, 0.28], [0.08, 0.32]], at: [0.95, F + 0.66, 0.2], color: "#2c5a48", rough: 0.3 }, { in: all, box: [0.42, 0.06, 0.3], r: 0.02, at: [0.52, F + 0.69, 0.42], turn: [0, 0.4, 0], color: "#fff", rough: 0.8 },
      { ...brass, tube: [[0.9, F + 3.9, 0.35], [0.9, F + 2.7, 0.35]], r: 0.014 }, { ...brass, lathe: [[0.05, 0.34], [0.12, 0.3], [0.34, 0.14], [0.44, 0], [0.42, 0], [0.32, 0.12], [0.1, 0.27]], at: [0.9, F + 2.4, 0.35] },
      { in: all, lathe: [[0, 0], [0.24, 0], [0.36, 0.3], [0.34, 0.56], [0.26, 0.66], [0.22, 0.62], [0, 0.6]], at: [-2.35, F + 0.08, -1.3], color: "#fff7ec", rough: 0.5 },
      { ...wood, box: [1.5, 0.07, 0.3], r: 0.02, at: [1.5, F + 2.55, -1.98] }, { ...wood, box: [1.5, 0.07, 0.3], r: 0.02, at: [1.5, F + 3.1, -1.98] },
      ...["#e2622b", "#2c5a48", "#f3e6cf", "#2c3f6b", "#e6b952"].map((c, i) => ({ in: all, box: [0.08, 0.3 + (i % 3) * 0.05, 0.2], r: 0.01, at: [0.95 + i * 0.1, F + 2.75 + (i % 3) * 0.025, -1.96], color: c, rough: 0.8 })), { in: all, lathe: [[0, 0], [0.1, 0], [0.16, 0.12], [0.08, 0.24], [0.1, 0.3]], at: [1.95, F + 2.58, -1.96], color: "#e2622b", rough: 0.35 },
      { in: all, box: [0.52, 0.42, 0.2], r: 0.09, at: [0.05, F + 0.92, -1.28], turn: [-0.3, 0.25, 0.12], color: "#f6e7c8", rough: 1 }, { in: all, box: [0.5, 0.4, 0.2], r: 0.09, at: [1.6, F + 0.9, -1.28], turn: [-0.3, -0.2, -0.1], color: "#2c5a48", rough: 1 },
    ];
    // Soft contact shadows, then the plant.
    [[0.75, -1.1, 1.75, 0.8], [0.75, 0.3, 0.8, 1], [-2.35, -1.3, 0.55, 1]].forEach(([x, z, r, k]) => [1, 0.8, 0.6].forEach((q, i) => parts.push({ in: all, lathe: [[0, 0], [r * q, 0]], size: [1, 1, k], at: [x, F + 0.118 + i * 0.003, z], color: "#20150c", alpha: 0.13, rough: 1 })));
    const leaves = [];
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, up = 0.55 + (i / 16) * 1.25, out = 0.42 - (i / 16) * 0.12, x = Math.cos(a) * out, z = Math.sin(a) * out;
      parts.push({ in: all, tube: [[-2.35, F + 0.6, -1.3], [-2.35 + x * 0.35, F + 0.6 + up * 0.7, -1.3 + z * 0.35], [-2.35 + x, F + 0.7 + up, -1.3 + z]], r: 0.014, color: "#57793f", rough: 0.8 });
      const leaf = { in: all, lathe: ball(0.24), size: [1, 0.12, 0.5], at: [-2.35 + x * 1.2, F + 0.72 + up, -1.3 + z * 1.2], turn: [0, -a, 0.35], color: i % 3 ? "#3d7a4b" : "#5c9a57", rough: 0.55, base: 0.35 };
      leaves.push(leaf); parts.push(leaf);
    }
    let own;
    const stage = window.solid(box, {
      parts, eye: [0, 1.5, 11], look: [0, 0.2, 0], sky: "#ffffff", floor: "#c8b8a4", key: "#fff3df", shadows: [[0, F - 0.1, 0, 5, 0.28]],
      fit(s, w, h) { const wide = w / h > 1.1; s.zoom = wide ? 2.75 : 1.36; s.shift = wide ? [-0.47, 0] : [0, -0.1]; },
      frame(t, s) {
        // The scene keeps its own copy of every part: work on those.
        const ours = (p) => s.parts[parts.indexOf(p)];
        if (!own) own = { back: ours(back), left: ours(left), pane: ours(pane), patch: ours(patch), bulb: ours(bulb), seat: seat.map(ours), leaves: leaves.map(ours) };
        const k = s.still ? 1 : 0.09;
        [wall, sofa].forEach((c) => { c.now = c.now.map((v, i) => v + (c.goal[i] - v) * k); });
        sun.now += (sun.goal - sun.now) * k;
        const d = sun.now, mix = (a, b) => a.map((v, i) => b[i] + (v - b[i]) * d);
        own.back.color = wall.now; own.left.color = wall.now.map((v) => v * 0.93); own.seat.forEach((p) => { p.color = sofa.now; });
        own.pane.color = mix([1, 0.95, 0.82], [0.1, 0.14, 0.32]); own.pane.glow = 0.25 + d * 0.5; own.patch.alpha = 0.02 + d * 0.4; own.bulb.glow = 0.15 + (1 - d) * 1.6;
        s.sky = mix([1, 1, 1], [0.42, 0.36, 0.42]); s.floor = mix([0.76, 0.68, 0.58], [0.2, 0.14, 0.13]); s.key = mix([1, 0.93, 0.83], [0.62, 0.4, 0.2]);
        all.turn = [0, -0.5 + Math.sin(t * 0.3) * 0.12 + s.x * 0.28 + (s.spin || 0) * 0.45, 0];
        own.leaves.forEach((l, i) => { l.turn = [0, l.turn[1], l.base + Math.sin(t * 1.3 + i) * 0.05]; });
        s.eye = [s.x * 0.5, 2.6 - s.y * 0.6, 11];
      },
    });
    const draw = () => { if (stage && stage.still) stage.draw(); };
    const hero = $(".hero"), note = el("p", "paint-note"); note.setAttribute("aria-live", "polite");
    let w = 0, c = 0, day = true;
    const say = () => { note.textContent = `دیوار ${WALLS[w][0]}، مبل ${SOFAS[c][0]}، ${day ? "نور روز" : "نور شب"}`; attachments.mix = `اتاق من: ${note.textContent}`; renderAttachments(); };
    const row = (label, list, pick) => {
      const g = el("div", "paint-row"), keys = list.map(([name, hex], i) => { const b = el("button"); b.type = "button"; b.style.setProperty("--c", hex); b.setAttribute("aria-label", label + " " + name); b.addEventListener("click", () => { clearInterval(tour); set(i); }); return b; });
      const set = (i) => { keys.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); pick(i); say(); draw(); };
      g.append(el("span", null, label), ...keys); panel.append(g); return set;
    };
    const setWall = row("دیوار", WALLS, (i) => { w = i; wall.goal = lin(WALLS[i][1]); hero.style.setProperty("--wall", WALLS[i][1]); });
    const setSofa = row("مبل", SOFAS, (i) => { c = i; sofa.goal = lin(SOFAS[i][1]); });
    const lamp = el("button", "paint-lamp", "چراغ را روشن کن"); lamp.type = "button"; lamp.setAttribute("aria-pressed", "false");
    lamp.addEventListener("click", () => { clearInterval(tour); day = !day; sun.goal = day ? 1 : 0; hero.classList.toggle("is-night", !day); lamp.textContent = day ? "چراغ را روشن کن" : "پرده را کنار بزن"; lamp.setAttribute("aria-pressed", String(!day)); say(); draw(); });
    const foot = el("div", "paint-foot"); foot.append(lamp, note); panel.append(foot);
    let step = 0;
    const tour = calm ? 0 : setInterval(() => { if (document.hidden || scrollY > innerHeight / 2) return; step++; if (step % 2) setWall(((step + 3) / 2) % 5); else setSofa((step / 2) % 5); }, 3000);
    setWall(1); setSofa(0);
  }

  /* جعبه‌ی نمونه: three tall samples side by side; every tap changes one, and the box says what the room becomes. */
  function samples() {
    const box = $("#mix");
    const SET = [
      { t: "کف", list: [["oak", "بلوط روشن", 2], ["travertine", "سنگ تراورتن", 1], ["terrazzo", "ترازو", 0], ["walnut", "گردو", 3], ["micro", "میکروسمنت", 0]] },
      { t: "دیوار", list: [["plaster", "گچ زیتونی", 2], ["tile", "کاشی سفالی", 3], ["linen", "پارچه‌ی کتان", 1], ["micro", "میکروسمنت", 0]] },
      { t: "جزئیات", list: [["brass", "برنج مات", 3], ["rattan", "حصیر", 2], ["linen", "کتان طبیعی", 1], ["walnut", "گردو", 3]] },
    ];
    const MOOD = [["ساده و خنک", "برای خانه‌ای کم‌وسیله و پر از نور", "interior-3"], ["روشن و آرام", "برای خانه‌ی کوچک یا کم‌نور", "interior-hero"], ["گرم و خانگی", "برای نشیمنی که همه در آن جمع می‌شوند", "interior-2"], ["پررنگ و اصیل", "برای کسی که خانه‌ی ایرانی را دوست دارد", "interior-hero"]];
    const wrap = el("div", "mix-tiles"), out = el("div", "mix-out"), at = [0, 0, 0]; out.setAttribute("aria-live", "polite");
    const tiles = SET.map((s, i) => {
      const b = el("button", "mix-tile"); b.type = "button"; b.addEventListener("click", () => { clearInterval(tour); turn(i, at[i] + 1); });
      const name = el("span", "mix-name"); b.append(name); wrap.append(b); return { b, name };
    });
    function turn(i, to) {
      const s = SET[i], n = (to + s.list.length) % s.list.length, [id, title] = s.list[n], face = el("span", "mix-face sw-" + id), old = $$(".mix-face", tiles[i].b); at[i] = n;
      face.setAttribute("aria-hidden", "true"); tiles[i].b.prepend(face); if (old.length > 1) old.slice(1).forEach((o) => o.remove());
      if (old[0]) { if (calm) old[0].remove(); else { old[0].classList.add("is-off"); setTimeout(() => old[0].remove(), 620); } }
      tiles[i].name.innerHTML = `<small>${s.t}</small>${title}`;
      say();
    }
    function say() {
      const mean = Math.round(SET.reduce((a, s, i) => a + s.list[at[i]][2], 0) / 3), [name, why, shot] = MOOD[mean], list = SET.map((s, i) => s.list[at[i]][1]).join("، ");
      out.innerHTML = `<img src="../../demos/photo/${shot}-800.webp" width="800" height="600" alt=""><p><strong>${name}</strong>${why}</p>`;
      const go = el("a", "btn btn-primary", "با همین سه نمونه وقت بگیر"), mix = el("button", "btn btn-line", "قاطی کن"); go.href = "#consult"; mix.type = "button";
      mix.addEventListener("click", () => { clearInterval(tour); SET.forEach((s, i) => setTimeout(() => turn(i, at[i] + 1 + Math.floor(Math.random() * (s.list.length - 1))), calm ? 0 : i * 130)); });
      out.append(go, mix); attachments.mix = `نمونه‌ها: ${list}`; renderAttachments();
    }
    box.append(wrap, out); SET.forEach((s, i) => turn(i, 0));
    let k = 0; const tour = calm ? 0 : setInterval(() => { if (document.hidden || scrollY > innerHeight / 2 || box.contains(document.activeElement)) return; turn(k % 3, at[k % 3] + 1); k++; }, 2300);
  }

  /* از خط تا خانه: the finished room under its own pencil drawing; the visitor pulls the line. */
  function draft() {
    const box = $("#draft"), range = el("input", "draft-range"), knob = el("span", "draft-knob");
    range.type = "range"; range.min = 0; range.max = 100; range.setAttribute("aria-label", "از طرح تا خانه‌ی ساخته‌شده"); range.dir = "ltr"; knob.setAttribute("aria-hidden", "true");
    let touched = false;
    const set = (v) => { range.value = v; box.style.setProperty("--cut", v + "%"); };
    range.addEventListener("input", () => { touched = true; set(range.value); });
    box.append(knob, range); set(calm ? 42 : 4);
    if (calm) return;
    const from = performance.now();
    (function run(now) { if (touched) return; const t = Math.min(1, Math.max(0, now - from - 700) / 2600), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; set(4 + e * 38); if (t < 1) requestAnimationFrame(run); })(from);
  }
})();
