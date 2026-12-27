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
  const attachments = { style: null, estimate: null };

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
  const visibleItems = () => items.filter((i) => !i.hidden);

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
    $("[data-lb-count]", lb).textContent = n(lbIndex + 1) + " از " + n(list.length);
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
    qCount.textContent = "پرسش " + n(qi + 1) + " از " + n(QUESTIONS.length);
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
    $("[data-result-match]", quiz).textContent = "هم‌خوانی با این سبک: " + n(Math.min(pct, 100)) + "٪ · سبک نزدیک بعدی: " + STYLES[second].name;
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
    attachments.style = "سبک‌یاب: " + qResult.dataset.style;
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
    if (a.unit === b.unit) return { big: a.num + " تا " + b.num, small: a.unit + " تومان" };
    return { big: a.num + " " + a.unit + " تا " + b.num, small: b.unit + " تومان" };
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
    $("[data-est-per]").textContent = "حدود " + n(Math.round(total / m2 / 1e5) / 10) + " میلیون تومان برای هر متر مربع";

    const dW = 3 + Math.ceil(m2 / 40) + (finish === "lux" ? 2 : 0);
    $("[data-est-design]").textContent = n(dW) + " تا " + n(dW + 2) + " هفته";
    if (scope === "build") {
      const bW = Math.round(6 + (m2 / 12) * { eco: 0.8, std: 1, lux: 1.3 }[finish]);
      $("[data-est-build]").textContent = n(bW) + " تا " + n(Math.round(bW * 1.25)) + " هفته";
    } else {
      $("[data-est-build]").textContent = "با پیمانکار شما";
    }

    const parts = [["طراحی", design], ["اجرا و متریال", build], ["مبلمان و دکور", furniture]].filter((p) => p[1] > 0);
    const bar = $("[data-est-bar]"), legend = $("[data-est-legend]");
    bar.textContent = ""; legend.textContent = "";
    parts.forEach(([name, v], i) => {
      const s = el("span"); s.style.width = (v / total) * 100 + "%"; s.style.background = PART_COLORS[i]; bar.append(s);
      const li = el("li"); const dot = el("i"); dot.style.background = PART_COLORS[i];
      li.append(dot, document.createTextNode(name + " " + n(Math.round((v / total) * 100)) + "٪")); legend.append(li);
    });

    const pct = ((m2 - area.min) / (area.max - area.min)) * 100;
    area.style.setProperty("--p", pct + "%");
    const areaTxt = n(m2) + " متر مربع";
    $("[data-area-out]").textContent = areaTxt;
    area.setAttribute("aria-valuetext", areaTxt);

    lastEstimate = { type, m2, text: "برآورد: " + TYPE_LABEL[type] + "، " + n(m2) + " متر، " + (scope === "build" ? "طراحی و اجرا" : "فقط طراحی") + "، سطح " + FINISH_LABEL[finish] + " (" + r.big + " " + r.small + ")" };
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
  // RTL: scrollLeft goes from 0 to negative values as we move forward.
  next.addEventListener("click", () => track.scrollBy({ left: -stepPx(), behavior: smooth() }));
  prev.addEventListener("click", () => track.scrollBy({ left: stepPx(), behavior: smooth() }));
  function updateStrip() {
    const max = track.scrollWidth - track.clientWidth;
    const pos = Math.abs(track.scrollLeft);
    prev.disabled = pos < 4;
    next.disabled = pos > max - 4;
  }
  track.addEventListener("scroll", updateStrip, { passive: true });
  window.addEventListener("resize", updateStrip);
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -stepPx() / 2, behavior: smooth() }); }
    if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: stepPx() / 2, behavior: smooth() }); }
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
      const rm = el("button", null, "حذف"); rm.type = "button"; rm.setAttribute("aria-label", "حذف پیوست " + (k === "style" ? "سبک‌یاب" : "برآورد"));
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
    $("[data-done-text]").textContent = "هماهنگ‌کنندهٔ استودیو تا پایان همین روز کاری با شمارهٔ " + n(0) + phone.replace(/\d/g, (d) => n(Number(d))) + " تماس می‌گیرد تا وقت جلسه را قطعی کند.";
    form.hidden = true; done.hidden = false;
    $("[data-done-title]").focus({ preventScroll: true });
    window.reveal(done);
  });

  $("[data-reset]").addEventListener("click", () => {
    form.reset();
    Object.keys(validators).forEach((k) => setError(k, ""));
    dayHint.textContent = "";
    attachments.style = attachments.estimate = null;
    renderAttachments();
    done.hidden = true; form.hidden = false;
    form.elements.name.focus({ preventScroll: true });
    window.reveal(form);
  });
})();
