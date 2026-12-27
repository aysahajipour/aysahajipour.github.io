/* Dadavar law office demo: lawyers, consultation wizard, fee and timeline estimator.
   Everything runs locally; nothing is sent anywhere. */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const nf = new Intl.NumberFormat("fa-IR");
  const n = (x) => nf.format(x);
  const toman = (x) => nf.format(x) + " تومان";
  const icon = (id, size = 28, cls = "ic") =>
    `<svg class="${cls}" width="${size}" height="${size}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;

  /* ---------- Data ---------- */
  const LAWYERS = {
    afshar: { name: "سارا افشار", mono: "س ا", seal: "خانواده و مهاجرت", role: "وکیل پایه‌یک دادگستری", area: "خانواده و مهاجرت",
      bio: "کارشناسی ارشد حقوق خصوصی؛ تمرکز بر حل‌وفصل اختلافات خانوادگی پیش از رسیدن به دادگاه.",
      years: 14, langs: "فارسی، انگلیسی", ink: "#15203a", ring: "#b08c52" },
    niknam: { name: "بهرام نیک‌نام", mono: "ب ن", seal: "ملکی و ثبتی", role: "وکیل پایه‌یک دادگستری", area: "ملکی و ثبتی",
      bio: "پیش از وکالت، سال‌ها کارشناس امور ثبتی؛ آشنا با پیچیدگی‌های سند، پیش‌فروش و مشارکت.",
      years: 19, langs: "فارسی", ink: "#5a3b28", ring: "#c9a96e" },
    tavakoli: { name: "لیلا توکلی", mono: "ل ت", seal: "تجاری و قرارداد", role: "وکیل پایه‌یک دادگستری", area: "تجاری، قرارداد و ثبت شرکت",
      bio: "دکتری حقوق تجارت بین‌الملل؛ تنظیم قرارداد و همراهی کسب‌وکارهای نوپا از ثبت تا مذاکره.",
      years: 11, langs: "فارسی، انگلیسی، فرانسه", ink: "#2a3a5f", ring: "#b08c52" },
    rostami: { name: "کاوه رستمی", mono: "ک ر", seal: "کیفری", role: "وکیل پایه‌یک دادگستری", area: "کیفری",
      bio: "دفاع در پرونده‌های کلاهبرداری، خیانت در امانت و جرایم رایانه‌ای؛ از دادسرا تا تجدیدنظر.",
      years: 16, langs: "فارسی، ترکی", ink: "#3f2a1c", ring: "#c9a96e" },
  };

  const CASES = [
    { id: "family", label: "خانواده", desc: "طلاق، مهریه، حضانت", icon: "i-family", lawyer: "afshar" },
    { id: "property", label: "ملکی", desc: "سند، خلع ید، اجاره", icon: "i-property", lawyer: "niknam" },
    { id: "commercial", label: "تجاری و قرارداد", desc: "قرارداد، چک، مطالبه", icon: "i-contract", lawyer: "tavakoli" },
    { id: "criminal", label: "کیفری", desc: "شکایت یا دفاع", icon: "i-criminal", lawyer: "rostami" },
    { id: "company", label: "ثبت شرکت", desc: "ثبت، تغییرات، برند", icon: "i-company", lawyer: "tavakoli" },
    { id: "immigration", label: "مهاجرت و اسناد", desc: "وکالت‌نامه، تأیید مدارک", icon: "i-passport", lawyer: "afshar" },
  ];

  const URGENCY = [
    { id: "normal", label: "عادی", desc: "مهلت مشخصی ندارم و می‌خواهم گزینه‌ها را بدانم.", mark: "u0" },
    { id: "week", label: "طی یک هفته", desc: "تصمیمی پیش رو دارم؛ مثلاً امضای قرارداد یا پاسخ به اظهارنامه.", mark: "u1" },
    { id: "urgent", label: "فوری", desc: "مهلت قانونی یا جلسهٔ دادگاه در چند روز آینده است.", mark: "u2" },
  ];

  const MODES = [
    { id: "inperson", label: "حضوری", desc: "در دفتر ونک؛ مدارک اصل را همراه بیاورید.", mins: 45, fee: 1800000, icon: "i-scale" },
    { id: "online", label: "آنلاین تصویری", desc: "تماس تصویری امن؛ مناسب مقیمان خارج از کشور.", mins: 45, fee: 1500000, icon: "i-passport" },
    { id: "phone", label: "تلفنی", desc: "برای پرسش‌های مشخص و کوتاه.", mins: 30, fee: 900000, icon: "i-contract" },
  ];

  /* Estimator. Fees in million toman, durations in weeks [min, max]. */
  const SERVICES = [
    { id: "divorce", group: "family", name: "طلاق توافقی", fee: [25, 40],
      steps: [
        { t: "جلسه و جمع‌آوری مدارک", d: "سند ازدواج، شناسنامه‌ها، فهرست توافق‌ها", w: [1, 1] },
        { t: "تنظیم توافق‌نامه", d: "مهریه، نفقه و اموال، بند به بند", w: [1, 2] },
        { t: "مرکز مشاوره و داوری", d: "جلسات مشاوره طبق رویهٔ دادگاه خانواده", w: [3, 6] },
        { t: "گواهی عدم امکان سازش", d: "صدور و قطعیت رأی", w: [2, 4] },
        { t: "ثبت در دفترخانه", d: "اجرای صیغه و ثبت طلاق", w: [1, 1] },
      ],
      extra: { label: "همراه با توافق حضانت و ملاقات فرزند", fee: [8, 15], step: { t: "توافق حضانت و ملاقات", d: "تنظیم جدول ملاقات و هزینه‌های فرزند", w: [1, 3] } } },
    { id: "mahr", group: "family", name: "مطالبهٔ مهریه", fee: [30, 60],
      steps: [
        { t: "ارزیابی و اظهارنامه", d: "بررسی سند و انتخاب مسیر اجرای ثبت یا دادگاه", w: [1, 2] },
        { t: "طرح دعوا یا درخواست اجرا", d: "تنظیم دادخواست و پیوست مدارک", w: [1, 2] },
        { t: "رسیدگی", d: "جلسات دادگاه و لوایح", w: [8, 20] },
        { t: "اجرای حکم", d: "شناسایی اموال و توقیف", w: [4, 12] },
      ],
      extra: { label: "همراه با مرحلهٔ تجدیدنظر", fee: [15, 30], step: { t: "تجدیدنظر", d: "لایحه و پیگیری در دادگاه تجدیدنظر", w: [8, 16] } } },
    { id: "deed", group: "property", name: "الزام به تنظیم سند رسمی", fee: [45, 90],
      steps: [
        { t: "بررسی قرارداد و استعلام ثبتی", d: "وضعیت سند، بازداشت و رهن", w: [1, 2] },
        { t: "اظهارنامه و دادخواست", d: "همراه با درخواست دستور موقت در صورت نیاز", w: [1, 3] },
        { t: "رسیدگی و کارشناسی", d: "جلسات دادگاه، نظر کارشناس رسمی", w: [12, 28] },
        { t: "اجرا و انتقال در دفترخانه", d: "تنظیم سند به نام شما", w: [4, 8] },
      ],
      extra: { label: "همراه با مرحلهٔ تجدیدنظر", fee: [20, 40], step: { t: "تجدیدنظر", d: "دفاع از رأی یا اعتراض به آن", w: [8, 20] } } },
    { id: "eviction", group: "property", name: "تخلیهٔ ملک استیجاری", fee: [15, 30],
      steps: [
        { t: "بررسی اجاره‌نامه", d: "نوع قرارداد و مرجع صالح", w: [0.5, 1] },
        { t: "درخواست دستور تخلیه", d: "ثبت در شورای حل اختلاف", w: [1, 2] },
        { t: "صدور و اجرای دستور", d: "ابلاغ و تخلیه با حضور مأمور", w: [2, 6] },
      ],
      extra: { label: "همراه با مطالبهٔ اجاره‌بهای معوق", fee: [6, 12], step: { t: "مطالبهٔ اجاره‌بها", d: "دادخواست جداگانه و توقیف ودیعه", w: [6, 12] } } },
    { id: "contract", group: "commercial", name: "تنظیم یا بازبینی قرارداد", fee: [8, 20],
      steps: [
        { t: "جلسهٔ شناخت معامله", d: "هدف شما، ریسک‌ها و خطوط قرمز", w: [0.5, 1] },
        { t: "پیش‌نویس یا یادداشت بازبینی", d: "بند به بند با توضیح ساده", w: [1, 2] },
        { t: "اصلاح نهایی", d: "یک دور اصلاح پس از نظر طرف مقابل", w: [0.5, 1] },
      ],
      extra: { label: "همراه با حضور در جلسهٔ مذاکره", fee: [5, 10], step: { t: "جلسهٔ مذاکره", d: "حضور وکیل کنار شما در جلسه", w: [0.5, 1] } } },
    { id: "claim", group: "commercial", name: "مطالبهٔ وجه چک", fee: [20, 45],
      steps: [
        { t: "بررسی چک و گواهی عدم پرداخت", d: "مهلت‌ها و مسئولیت ظهرنویس‌ها", w: [0.5, 1] },
        { t: "اجرائیه یا دادخواست", d: "انتخاب سریع‌ترین مسیر قانونی", w: [1, 2] },
        { t: "توقیف اموال", d: "تأمین خواسته و شناسایی حساب‌ها", w: [2, 6] },
        { t: "رسیدگی و وصول", d: "در صورت اعتراض صادرکننده", w: [8, 20] },
      ],
      extra: { label: "همراه با مرحلهٔ تجدیدنظر", fee: [12, 25], step: { t: "تجدیدنظر", d: "پاسخ به اعتراض طرف مقابل", w: [8, 16] } } },
    { id: "criminal", group: "criminal", name: "دفاع کیفری در دادسرا و دادگاه", fee: [60, 150],
      steps: [
        { t: "مطالعهٔ پرونده", d: "کپی اوراق و جلسهٔ محرمانه با موکل", w: [1, 2] },
        { t: "مرحلهٔ تحقیقات دادسرا", d: "حضور در بازجویی و لوایح", w: [8, 24] },
        { t: "دادگاه بدوی", d: "جلسات رسیدگی و دفاعیهٔ نهایی", w: [8, 20] },
      ],
      extra: { label: "همراه با مرحلهٔ تجدیدنظر", fee: [30, 60], step: { t: "تجدیدنظر", d: "لایحهٔ اعتراض و پیگیری", w: [8, 20] } } },
    { id: "company", group: "company", name: "ثبت شرکت با مسئولیت محدود", fee: [12, 22],
      steps: [
        { t: "جلسهٔ ساختار شرکت", d: "سهم شرکا، مدیران و موضوع فعالیت", w: [0.5, 1] },
        { t: "اساسنامه و صورت‌جلسات", d: "متناسب با توافق شرکا", w: [1, 1] },
        { t: "ثبت در سامانه و پیگیری", d: "رفع نقص تا صدور آگهی", w: [2, 4] },
      ],
      extra: { label: "همراه با ثبت علامت تجاری", fee: [10, 18], step: { t: "ثبت علامت تجاری", d: "اظهارنامه، آگهی و صدور گواهی", w: [10, 20] } } },
    { id: "docs", group: "immigration", name: "وکالت‌نامه و تأیید مدارک برای خارج", fee: [6, 12],
      steps: [
        { t: "بررسی هدف و کشور مقصد", d: "متن دقیق وکالت‌نامه و مدارک لازم", w: [0.5, 1] },
        { t: "تنظیم در دفترخانه یا کنسولگری", d: "هماهنگی وقت و حضور", w: [1, 2] },
        { t: "تأیید دادگستری و امور خارجه", d: "پیگیری مهرهای لازم", w: [1, 2] },
      ],
      extra: { label: "همراه با ترجمهٔ رسمی مدارک", fee: [3, 8], step: { t: "ترجمهٔ رسمی", d: "دارالترجمهٔ رسمی و تأییدات", w: [1, 2] } } },
  ];

  const COMPLEX = [
    { fee: 1, time: 1, help: "مدارک کامل است و طرف مقابل کمابیش همکاری می‌کند." },
    { fee: 1.45, time: 1.3, help: "بخشی از مدارک ناقص است یا طرف مقابل اعتراض دارد." },
    { fee: 2.1, time: 1.7, help: "چند طرف، کارشناسی متعدد یا سابقهٔ پروندهٔ قبلی دارد." },
  ];

  /* ---------- Team ---------- */
  function sealSVG(id, l) {
    const label = `${l.name}  ✦  ${l.seal}`;
    const stars = [0, 72, 144, 216, 288].map((a) => {
      const r = (a - 90) * Math.PI / 180;
      return `<circle cx="${(66 + 33 * Math.cos(r)).toFixed(2)}" cy="${(66 + 33 * Math.sin(r)).toFixed(2)}" r="1.4" fill="${l.ring}"/>`;
    }).join("");
    return `<svg class="seal" viewBox="0 0 132 132" aria-hidden="true" focusable="false">
      <defs><path id="arc-${id}" d="M66 116a50 50 0 1 1 0 -100a50 50 0 1 1 0 100"/></defs>
      <circle cx="66" cy="66" r="64" fill="#fbf8f1" stroke="${l.ring}" stroke-width="1.2"/>
      <circle cx="66" cy="66" r="59" fill="none" stroke="${l.ring}" stroke-width=".6"/>
      <text font-size="9.5" fill="${l.ink}" text-anchor="middle"><textPath href="#arc-${id}" startOffset="50%">${label}</textPath></text>
      <circle cx="66" cy="66" r="40" fill="${l.ink}"/>
      <circle cx="66" cy="66" r="36" fill="none" stroke="${l.ring}" stroke-width=".8" stroke-dasharray="1.5 2.5"/>
      ${stars}
      <text font-size="8" fill="${l.ring}" text-anchor="middle" x="66" y="122">◆</text>
      <text x="66" y="76" text-anchor="middle" font-size="27" fill="${l.ring}">${l.mono}</text>
    </svg>`;
  }

  const teamGrid = $("#team-grid");
  if (teamGrid) {
    teamGrid.innerHTML = Object.entries(LAWYERS).map(([id, l]) => `
      <li class="lawyer">
        ${sealSVG(id, l)}
        <h3>${l.name}</h3>
        <p class="role">${l.area}</p>
        <p class="role-sub">${l.role}</p>
        <p class="bio">${l.bio}</p>
        <dl>
          <div><dt>سابقهٔ وکالت</dt><dd>${n(l.years)} سال</dd></div>
          <div><dt>زبان جلسه</dt><dd>${l.langs}</dd></div>
        </dl>
      </li>`).join("");
  }

  /* ---------- Wizard ---------- */
  const form = $("#consult-form");
  if (!form) return;

  const state = { step: 1, caseId: null, urgency: null, mode: null, day: null, time: null };
  const TOTAL = 5;

  $("#case-choices").innerHTML = CASES.map((c) => `
    <label class="choice">
      <input type="radio" name="case" value="${c.id}">
      <span class="choice-body">${icon(c.icon, 30)}<span><strong>${c.label}</strong><small>${c.desc}</small></span></span>
    </label>`).join("") + `
    <label class="choice">
      <input type="radio" name="case" value="unsure">
      <span class="choice-body">${icon("i-scale", 30)}<span><strong>مطمئن نیستم</strong><small>در جلسه حوزه را با هم مشخص می‌کنیم</small></span></span>
    </label>`;
  // 7 options in a 3-col grid: let the last one span a full row for balance
  $("#case-choices").lastElementChild.style.gridColumn = "1 / -1";

  $("#urgency-choices").innerHTML = URGENCY.map((u) => `
    <label class="choice choice-urg">
      <input type="radio" name="urgency" value="${u.id}">
      <span class="choice-body"><span class="urg-mark ${u.mark}" aria-hidden="true"></span><span><strong>${u.label}</strong><small>${u.desc}</small></span></span>
    </label>`).join("");

  $("#mode-choices").innerHTML = MODES.map((m) => `
    <label class="choice choice-mode">
      <input type="radio" name="mode" value="${m.id}">
      <span class="choice-body">${icon(m.icon, 30)}<span><strong>${m.label}</strong><small>${m.desc}</small><span class="price">${n(m.mins)} دقیقه · ${toman(m.fee)}</span></span></span>
    </label>`).join("");

  /* Dates: Tehran "today", next 14 calendar days */
  function tehranToday() {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(new Date()).reduce((a, x) => (a[x.type] = x.value, a), {});
    return Date.UTC(+p.year, +p.month - 1, +p.day, 12);
  }
  const fmt = (o) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", ...o });
  const fWd = fmt({ weekday: "short" }), fWdLong = fmt({ weekday: "long" }), fD = fmt({ day: "numeric" }),
    fM = fmt({ month: "long" }), fMY = fmt({ month: "long", year: "numeric" }), fFull = fmt({ weekday: "long", day: "numeric", month: "long" });
  const jYear = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { timeZone: "UTC", year: "numeric" });

  const base = tehranToday();
  const DAYS = Array.from({ length: 14 }, (_, i) => {
    const t = base + (i + 1) * 864e5;
    const d = new Date(t);
    return { i, t, wd: d.getUTCDay(), date: d };
  });

  function hoursFor(day, mode) {
    if (day.wd === 5) return [];
    if (day.wd === 4) return [9, 10, 11, 12];
    const h = [9, 10, 11, 12, 14, 15, 16, 17];
    if (mode === "online" || mode === "phone") h.push(18, 19);
    return h;
  }
  const taken = (day, h) => ((day.i * 7 + h * 13 + day.wd * 3) % 5) < 2;
  const freeHours = (day, mode) => hoursFor(day, mode).filter((h) => !taken(day, h));
  const timeLabel = (h) => `${n(h)}:${n(0)}${n(0)}`;

  const monthLabel = (() => {
    const a = fM.format(DAYS[0].date), b = fM.format(DAYS[DAYS.length - 1].date);
    return a === b ? fMY.format(DAYS[0].date) : `${a} و ${fMY.format(DAYS[DAYS.length - 1].date)}`;
  })();
  $("#date-month").textContent = monthLabel;

  const strip = $("#date-strip");
  const slotsEl = $("#slots");

  function renderDays() {
    const earliest = DAYS.filter((d) => freeHours(d, state.mode).length).slice(0, 2).map((d) => d.i);
    strip.innerHTML = DAYS.map((d) => {
      const closed = d.wd === 5;
      const full = !closed && freeHours(d, state.mode).length === 0;
      const sel = state.day === d.i;
      const flag = closed ? "تعطیل" : full ? "تکمیل" : (state.urgency === "urgent" && earliest.includes(d.i) ? "زودترین" : "");
      return `<button type="button" class="day" role="radio" data-day="${d.i}" aria-checked="${sel}" tabindex="${sel || (state.day === null && d.i === earliest[0]) ? 0 : -1}" ${closed || full ? "disabled" : ""}
        aria-label="${fFull.format(d.date)}${flag ? "، " + flag : ""}">
        <span class="wd">${fWd.format(d.date)}</span><span class="dn">${fD.format(d.date)}</span><span class="mn">${fM.format(d.date)}</span><span class="flag">${flag}</span></button>`;
    }).join("");
  }

  function renderSlots() {
    if (state.day === null) {
      slotsEl.innerHTML = `<p class="slots-empty">ابتدا یک روز را انتخاب کنید.</p>`;
      return;
    }
    const day = DAYS[state.day];
    const hours = hoursFor(day, state.mode);
    if (state.time !== null && (!hours.includes(state.time) || taken(day, state.time))) state.time = null;
    const firstFree = hours.find((h) => !taken(day, h));
    slotsEl.innerHTML = hours.map((h) => {
      const t = taken(day, h), sel = state.time === h;
      return `<button type="button" class="slot num" role="radio" data-time="${h}" aria-checked="${sel}" tabindex="${sel || (state.time === null && h === firstFree) ? 0 : -1}" ${t ? "disabled" : ""} aria-label="ساعت ${timeLabel(h)}${t ? "، رزرو شده" : ""}">${timeLabel(h)}</button>`;
    }).join("");
  }

  function roving(container, sel, onPick) {
    container.addEventListener("click", (e) => {
      const b = e.target.closest(sel);
      if (b && !b.disabled) onPick(b);
    });
    container.addEventListener("keydown", (e) => {
      const keys = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 };
      if (!(e.key in keys)) return;
      const items = $$(sel, container).filter((b) => !b.disabled);
      const idx = items.indexOf(document.activeElement);
      if (idx < 0) return;
      e.preventDefault();
      const next = items[(idx + keys[e.key] + items.length) % items.length];
      onPick(next);
    });
  }
  roving(strip, ".day", (b) => {
    state.day = +b.dataset.day;
    renderDays(); renderSlots(); updateSummary();
    $(`.day[data-day="${state.day}"]`, strip).focus();
  });
  roving(slotsEl, ".slot", (b) => {
    state.time = +b.dataset.time;
    renderSlots(); updateSummary();
    $(`.slot[data-time="${state.time}"]`, slotsEl).focus();
  });

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "case") state.caseId = t.value;
    if (t.name === "urgency") {
      state.urgency = t.value;
      $("#urgent-note").hidden = t.value !== "urgent";
    }
    if (t.name === "mode") state.mode = t.value;
    if (["case", "urgency", "mode"].includes(t.name)) $("#err-" + state.step).hidden = true;
    updateSummary();
  });

  const sum = (k) => $(`[data-sum="${k}"]`);
  function setSum(k, text, fallback) {
    const el = sum(k);
    el.textContent = text || fallback;
    el.classList.toggle("empty", !text);
  }
  function updateSummary() {
    const c = CASES.find((x) => x.id === state.caseId);
    setSum("case", c ? c.label : state.caseId === "unsure" ? "هنوز مشخص نیست" : "", "انتخاب نشده");
    const u = URGENCY.find((x) => x.id === state.urgency);
    setSum("urgency", u && u.label, "انتخاب نشده");
    const m = MODES.find((x) => x.id === state.mode);
    setSum("mode", m && `${m.label}، ${n(m.mins)} دقیقه`, "انتخاب نشده");
    const when = state.day !== null && state.time !== null
      ? `${fFull.format(DAYS[state.day].date)}، ساعت ${timeLabel(state.time)}`
      : state.day !== null ? fFull.format(DAYS[state.day].date) : "";
    setSum("when", when, "انتخاب نشده");
    setSum("lawyer", c ? LAWYERS[c.lawyer].name : state.caseId === "unsure" ? "پس از بررسی پذیرش" : "", "پس از انتخاب موضوع");
    $("#sum-fee").textContent = m ? toman(m.fee) : "—";
  }

  function validate(step) {
    if (step === 1) return !!state.caseId;
    if (step === 2) return !!state.urgency;
    if (step === 3) return !!state.mode;
    if (step === 4) return state.day !== null && state.time !== null;
    return true;
  }

  const panels = $$(".panel", form);
  const stepItems = $$("#steps li");
  const btnBack = $("#btn-back"), btnNext = $("#btn-next"), btnSubmit = $("#btn-submit");

  function go(step, focus = true) {
    state.step = step;
    panels.forEach((p) => (p.hidden = +p.dataset.panel !== step));
    stepItems.forEach((li) => {
      const s = +li.dataset.step;
      li.classList.toggle("done", s < step);
      if (s === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    btnBack.hidden = step === 1;
    btnNext.hidden = step === TOTAL;
    btnSubmit.hidden = step !== TOTAL;
    if (step === 4) {
      renderDays(); renderSlots();
      if (state.day === null && state.urgency === "urgent") {
        const first = DAYS.find((d) => freeHours(d, state.mode).length);
        if (first) { state.day = first.i; renderDays(); renderSlots(); updateSummary(); }
      }
    }
    if (focus) {
      const legend = $(".panel-title", panels[step - 1]);
      legend.focus({ preventScroll: true });
      const top = $("#wizard").getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) $("#wizard").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  }

  btnNext.addEventListener("click", () => {
    const err = $("#err-" + state.step);
    if (!validate(state.step)) {
      if (err) err.hidden = false;
      // move focus to the first control of the step that still needs an answer
      const panel = panels[state.step - 1];
      const target = $("input:checked", panel) || $("input:not([disabled]), select, textarea, button:not([disabled]):not([hidden])", panel);
      if (target) target.focus();
      return;
    }
    if (err) err.hidden = true;
    go(state.step + 1);
  });
  btnBack.addEventListener("click", () => go(state.step - 1));

  /* Contact validation */
  const toLatin = (s) => s.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const normPhone = (s) => {
    let p = toLatin(s).replace(/[\s\-()]/g, "");
    if (p.startsWith("+98")) p = "0" + p.slice(3);
    else if (p.startsWith("0098")) p = "0" + p.slice(4);
    return p;
  };
  const fields = {
    name: { el: $("#f-name"), err: $("#e-name"), ok: (v) => v.trim().length >= 3 },
    phone: { el: $("#f-phone"), err: $("#e-phone"), ok: (v) => /^09\d{9}$/.test(normPhone(v)) },
    email: { el: $("#f-email"), err: $("#e-email"), ok: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) },
  };
  function checkField(f) {
    const good = f.ok(f.el.value);
    f.el.setAttribute("aria-invalid", String(!good));
    f.err.hidden = good;
    return good;
  }
  Object.values(fields).forEach((f) => {
    f.el.addEventListener("blur", () => { if (f.el.value) checkField(f); });
    f.el.addEventListener("input", () => { if (f.el.getAttribute("aria-invalid") === "true") checkField(f); });
  });
  // show Persian digits while typing the phone number
  $("#f-phone").addEventListener("input", (e) => {
    const el = e.target, v = el.value.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    if (v !== el.value) { const pos = el.selectionStart; el.value = v; el.setSelectionRange(pos, pos); }
  });
  const agree = $("#f-agree");
  agree.addEventListener("change", () => { if (agree.checked) $("#e-agree").hidden = true; });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.step !== TOTAL) { btnNext.click(); return; }
    let first = null;
    Object.values(fields).forEach((f) => { if (!checkField(f) && !first) first = f.el; });
    const agreed = agree.checked;
    $("#e-agree").hidden = agreed;
    if (!agreed && !first) first = agree;
    if (first) { first.focus(); return; }

    const y = jYear.format(new Date(base)).replace(/\D/g, "");
    const rnd = String(Math.floor(1000 + Math.random() * 9000));
    $("#tracking-code").textContent = "DA-" + n(+y).replace(/٬/g, "") + "-" + rnd.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    const m = MODES.find((x) => x.id === state.mode);
    const firstName = fields.name.el.value.trim().split(/\s+/)[0];
    $("#success-lead").textContent =
      `${firstName} عزیز، جلسهٔ ${m.label} شما برای ${fWdLong.format(DAYS[state.day].date)} ${fD.format(DAYS[state.day].date)} ${fM.format(DAYS[state.day].date)}، ساعت ${timeLabel(state.time)} رزرو موقت شد. تأیید نهایی با تماس پذیرش انجام می‌شود.`;
    form.hidden = true;
    $("#steps").hidden = true;
    const s = $("#success");
    s.hidden = false;
    s.focus({ preventScroll: true });
    window.reveal(s);
    window.toast && window.toast("درخواست مشاوره ثبت شد (نمایشی)");
  });

  $("#btn-restart").addEventListener("click", () => {
    form.reset();
    Object.assign(state, { caseId: null, urgency: null, mode: null, day: null, time: null });
    Object.values(fields).forEach((f) => { f.el.removeAttribute("aria-invalid"); f.err.hidden = true; });
    $("#urgent-note").hidden = true;
    $$(".field-error[id^='err-']").forEach((e) => (e.hidden = true));
    $("#success").hidden = true;
    form.hidden = false;
    $("#steps").hidden = false;
    updateSummary();
    go(1);
  });

  updateSummary();
  go(1, false);

  function preselectCase(caseId) {
    const input = $(`input[name="case"][value="${caseId}"]`, form);
    if (!input || !$("#success").hidden) return;
    input.checked = true;
    state.caseId = caseId;
    $("#err-1").hidden = true;
    updateSummary();
    if (state.step !== 1) go(1, false);
  }

  /* ---------- Estimator ---------- */
  const sel = $("#est-service");
  const groups = CASES.map((c) => {
    const items = SERVICES.filter((s) => s.group === c.id);
    return items.length ? `<optgroup label="${c.label}">${items.map((s) => `<option value="${s.id}">${s.name}</option>`).join("")}</optgroup>` : "";
  }).join("");
  sel.innerHTML = groups;

  const SCALE_MAX = 400; // million toman, top of the comparison bar
  const roundFee = (v) => (v >= 50 ? Math.round(v / 5) * 5 : Math.round(v));
  function fmtWeeks(w, unit) {
    if (unit === "month") return Math.max(1, Math.round(w / 4.33));
    return Math.max(1, Math.round(w));
  }
  function durText(w) {
    const [a, b] = w;
    if (b <= 1) return a < 1 ? "چند روز" : "حدود ۱ هفته";
    if (b <= 10) { const x = fmtWeeks(a, "week"), y = fmtWeeks(b, "week"); return x === y ? `${n(x)} هفته` : `${n(x)} تا ${n(y)} هفته`; }
    const x = fmtWeeks(a, "month"), y = fmtWeeks(b, "month");
    return x === y ? `${n(x)} ماه` : `${n(x)} تا ${n(y)} ماه`;
  }

  const estResult = $(".est-result");
  function renderEstimate(flash) {
    const s = SERVICES.find((x) => x.id === sel.value) || SERVICES[0];
    const cx = COMPLEX[+$('input[name="complexity"]:checked').value];
    const extraOn = $("#est-appeal").checked;
    $("#est-appeal-label").textContent = s.extra.label;
    $("#est-complexity-help").textContent = cx.help;

    let fMin = s.fee[0] * cx.fee, fMax = s.fee[1] * cx.fee;
    const steps = s.steps.map((st) => ({ ...st, w: [st.w[0] * cx.time, st.w[1] * cx.time] }));
    if (extraOn) {
      fMin += s.extra.fee[0]; fMax += s.extra.fee[1];
      steps.push({ ...s.extra.step, w: [s.extra.step.w[0] * cx.time, s.extra.step.w[1] * cx.time], opt: true });
    }
    fMin = roundFee(fMin); fMax = roundFee(fMax);
    const tMin = steps.reduce((a, x) => a + x.w[0], 0), tMax = steps.reduce((a, x) => a + x.w[1], 0);

    $("#est-name").textContent = s.name;
    $("#est-fee").textContent = `${n(fMin)} تا ${n(fMax)}`;
    const months = tMax > 10;
    const a = fmtWeeks(tMin, months ? "month" : "week"), b = fmtWeeks(tMax, months ? "month" : "week");
    $("#est-time").textContent = a === b ? n(a) : `${n(a)} تا ${n(b)}`;
    $("#est-time-unit").textContent = months ? "ماه" : "هفته";

    const fill = $("#est-bar-fill");
    fill.style.right = (fMin / SCALE_MAX * 100).toFixed(1) + "%";
    fill.style.width = (Math.max(1.5, (fMax - fMin) / SCALE_MAX * 100)).toFixed(1) + "%";
    $("#est-bar-cap").textContent = `جایگاه این بازه روی مقیاس ۰ تا ${n(SCALE_MAX)} میلیون تومان؛ حق‌الوکاله بخش‌بندی و مرحله‌به‌مرحله پرداخت می‌شود.`;

    $("#est-steps").innerHTML = steps.map((st, i) => `
      <li class="${st.opt ? "t-opt" : ""}">
        <span class="t-n">${n(i + 1)}</span>
        <span class="t-body"><strong>${st.t}</strong><span>${st.d}</span></span>
        <span class="t-dur">${durText(st.w)}</span>
      </li>`).join("");

    if (flash) {
      estResult.classList.remove("flash");
      void estResult.offsetWidth;
      estResult.classList.add("flash");
    }
  }
  $("#est-form").addEventListener("change", () => renderEstimate(false));
  $("#est-form").addEventListener("submit", (e) => e.preventDefault());
  renderEstimate(false);

  $$("[data-estimate]").forEach((b) => b.addEventListener("click", () => {
    sel.value = b.dataset.estimate;
    renderEstimate(true);
    $("#estimate").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    sel.focus({ preventScroll: true });
  }));

  $("#est-cta").addEventListener("click", () => {
    const s = SERVICES.find((x) => x.id === sel.value);
    if (s) preselectCase(s.group);
  });
})();
