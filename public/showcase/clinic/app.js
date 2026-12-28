/* Clinic Susan demo: services, doctors, booking, opening hours, FAQ.
   Everything is local; nothing is sent to a server. */
(function () {
  "use strict";

  const TZ = "Asia/Tehran";

  /* ---------- Data ---------- */

  // Persian week: index 0 = Saturday ... 6 = Friday
  const WEEK = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

  const HOURS = [
    { open: 8, close: 20 },
    { open: 8, close: 20 },
    { open: 8, close: 20 },
    { open: 8, close: 20 },
    { open: 8, close: 20 },
    { open: 8, close: 14 },
    null,
  ];

  const GROUP_LABEL = { internal: "داخلی", heart: "قلب", dental: "دندانپزشکی" };

  const SERVICES = [
    { id: "s-visit", group: "internal", name: "ویزیت پزشک داخلی", minutes: 30, price: 650000,
      desc: "بررسی علائم، سابقه‌ی بیماری و داروها با وقت کافی برای پرسش." },
    { id: "s-checkup", group: "internal", name: "چکاپ سالانه", minutes: 45, price: 1400000,
      desc: "معاینه‌ی کامل، درخواست آزمایش مناسب سن و جمع‌بندی مکتوب." },
    { id: "s-diabetes", group: "internal", name: "پیگیری دیابت و فشار خون", minutes: 30, price: 600000,
      desc: "مرور قندهای ثبت‌شده، تنظیم دارو و برنامه‌ی تغذیه." },
    { id: "s-cardio", group: "heart", name: "ویزیت متخصص قلب", minutes: 30, price: 950000,
      desc: "بررسی درد قفسه‌ی سینه، تپش قلب و ارزیابی ریسک." },
    { id: "s-ecg", group: "heart", name: "نوار قلب و ویزیت", minutes: 45, price: 1250000,
      desc: "نوار قلب در همان مراجعه خوانده و گزارش همان روز تحویل می‌شود." },
    { id: "s-echo", group: "heart", name: "اکوکاردیوگرافی", minutes: 40, price: 2100000,
      desc: "تصویر‌برداری از قلب با گزارش کتبی و توضیح روی صفحه." },
    { id: "s-scale", group: "dental", name: "جرم‌گیری و بهداشت", minutes: 40, price: 900000,
      desc: "جرم‌گیری، پولیش و آموزش مسواک و نخ دندان متناسب با دهان شما." },
    { id: "s-filling", group: "dental", name: "ترمیم و پرکردگی", minutes: 45, price: 1600000,
      desc: "ترمیم پوسیدگی با کامپوزیت هم‌رنگ دندان." },
    { id: "s-laminate", group: "dental", name: "مشاوره‌ی لمینت و زیبایی", minutes: 30, price: 500000,
      desc: "بررسی لبخند، طرح پیشنهادی و برآورد هزینه پیش از هر اقدام." },
  ];

  /* Portrait palettes for the illustrated doctor avatars. */
  const LOOKS = {
    "d-rahimi": { kind: "f", skin: "#f1c9a8", skinShade: "#dca587", cover: "#efe5d3", coverShade: "#d4c6ad", hair: "#4a2f22", shirt: "#7f9f86", bg1: "#e3ece2", bg2: "#bcd3c2" },
    "d-karimi": { kind: "m", skin: "#e2b08e", skinShade: "#c48d6c", hair: "#2b211c", beard: true, shirt: "#5d86a6", bg1: "#e4ecf1", bg2: "#b8ccd9" },
    "d-sadeghi": { kind: "f", skin: "#f3d0b4", skinShade: "#ddae8f", cover: "#c98e80", coverShade: "#a9695b", hair: "#3a2419", shirt: "#3f7d78", bg1: "#f7e6dc", bg2: "#efc6b3" },
    "d-moradi": { kind: "m", skin: "#eec19f", skinShade: "#d29d7c", hair: "#5a3a28", glasses: true, shirt: "#9cb89f", bg1: "#f3ecdc", bg2: "#dcd0b4" },
  };

  const DOCTORS = [
    { id: "d-rahimi", name: "دکتر مریم رحیمی", role: "پزشک داخلی",
      bio: "فارغ‌التحصیل پزشکی عمومی و دوره‌ی تخصصی داخلی؛ علاقه‌مند به پیگیری بیماری‌های مزمن.",
      services: ["s-visit", "s-checkup", "s-diabetes"], days: [0, 2, 4], start: 9, end: 17 },
    { id: "d-karimi", name: "دکتر آرش کریمی", role: "متخصص قلب و عروق",
      bio: "فلوشیپ اکوکاردیوگرافی؛ سال‌ها سابقه‌ی کار در بخش مراقبت‌های قلبی.",
      services: ["s-cardio", "s-ecg", "s-echo"], days: [1, 3, 5], start: 10, end: 18 },
    { id: "d-sadeghi", name: "دکتر نیلوفر صادقی", role: "دندانپزشک ترمیمی و زیبایی",
      bio: "تمرکز بر ترمیم‌های محافظه‌کارانه و لمینت با ظاهر طبیعی.",
      services: ["s-scale", "s-filling", "s-laminate"], days: [0, 1, 3], start: 9, end: 19 },
    { id: "d-moradi", name: "دکتر پویا مرادی", role: "دندانپزشک عمومی",
      bio: "جرم‌گیری، ترمیم و درمان‌های اورژانسی دندان با رویکرد بدون درد.",
      services: ["s-scale", "s-filling"], days: [2, 4, 5], start: 8, end: 14 },
  ];

  /* ---------- Helpers ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const fmt = (n) => new Intl.NumberFormat("fa-IR").format(n);
  const toman = (n) => fmt(n) + " تومان";
  const pad = (n) => String(n).padStart(2, "0");
  const timeLabel = (h, m) => fmt(h).padStart(1, "۰") + ":" + (m === 0 ? "۰۰" : fmt(m));

  const serviceById = (id) => SERVICES.find((s) => s.id === id);
  const doctorById = (id) => DOCTORS.find((d) => d.id === id);

  // Current Tehran time as plain numbers, independent of the visitor's clock zone.
  function tehranNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", weekday: "short",
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    const jsDay = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get("weekday")];
    return {
      year: +get("year"), month: +get("month"), day: +get("day"),
      hour: +get("hour"), minute: +get("minute"),
      weekIndex: (jsDay + 1) % 7, // Saturday = 0
    };
  }

  // A date n days after today in Tehran, as a UTC-noon Date so formatting never shifts a day.
  function tehranDatePlus(n) {
    const t = tehranNow();
    return new Date(Date.UTC(t.year, t.month - 1, t.day + n, 12));
  }

  function weekIndexOf(date) {
    return (date.getUTCDay() + 1) % 7;
  }

  const persianFormat = (opts) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", ...opts });
  const fmtWeekday = persianFormat({ weekday: "long" });
  const fmtDayNumber = persianFormat({ day: "numeric" });
  const fmtMonth = persianFormat({ month: "long" });
  const fmtFull = persianFormat({ weekday: "long", day: "numeric", month: "long" });

  // Stable pseudo-random so the same slot stays taken between re-renders.
  function isTaken(seed) {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    return h % 100 < 28;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- Opening hours ---------- */

  function renderHoursTable() {
    const body = $("#hours-body");
    if (!body) return;
    const today = tehranNow().weekIndex;
    body.replaceChildren();
    WEEK.forEach((name, i) => {
      const row = el("tr");
      if (i === today) row.className = "is-today";
      if (!HOURS[i]) row.classList.add("is-closed");
      const th = el("th", null, name);
      th.scope = "row";
      if (i === today) th.append(" ", el("span", "today-tag", "امروز"));
      const range = HOURS[i]
        ? `${fmt(HOURS[i].open)}:۰۰ تا ${fmt(HOURS[i].close)}:۰۰`
        : "تعطیل";
      const cell = el("td", "num");
      const bar = el("span", "hours-bar");
      if (HOURS[i]) {
        // The day is drawn from 7 to 21 o'clock.
        bar.style.setProperty("--from", (HOURS[i].open - 7) / 14);
        bar.style.setProperty("--to", (HOURS[i].close - 7) / 14);
      }
      if (i === today) bar.append(el("i"));
      cell.append(bar, el("span", null, range));
      row.append(th, cell);
      body.append(row);
    });
  }

  function updateOpenStatus() {
    const now = tehranNow();
    const today = HOURS[now.weekIndex];
    const minutes = now.hour * 60 + now.minute;
    let state = "closed";
    let text;

    if (today && minutes >= today.open * 60 && minutes < today.close * 60) {
      state = "open";
      text = `الان باز است؛ تا ساعت ${fmt(today.close)}:۰۰ پذیرش داریم`;
    } else {
      let next = null;
      for (let step = 0; step < 8 && !next; step++) {
        const idx = (now.weekIndex + step) % 7;
        const h = HOURS[idx];
        if (!h) continue;
        if (step === 0 && minutes >= h.open * 60) continue;
        next = { step, idx, h };
      }
      if (next) {
        const when = next.step === 0 ? "امروز" : next.step === 1 ? "فردا" : WEEK[next.idx];
        text = `الان بسته است؛ ${when} از ساعت ${fmt(next.h.open)}:۰۰ باز می‌شود`;
      } else {
        text = "الان بسته است";
      }
    }

    const mark = $(".hours-bar i");
    if (mark) mark.style.setProperty("--now", Math.min(1, Math.max(0, (minutes / 60 - 7) / 14)));

    $$("[data-open-status]").forEach((n) => (n.textContent = text));
    $$("[data-open-short]").forEach((n) => (n.textContent = state === "open" ? "الان باز است" : "الان بسته است"));
    $$("[data-open-dot]").forEach((n) => n.setAttribute("data-state", state));
  }

  /* ---------- Services ---------- */

  const state = { group: "all", query: "" };

  function renderServices() {
    const list = $("#service-list");
    const status = $("#service-status");
    const empty = $("#service-empty");
    const q = state.query.trim();

    const norm = (t) => String(t).toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ");
    const items = SERVICES.filter((s) => {
      const inGroup = state.group === "all" || s.group === state.group;
      const inQuery = !q || norm(s.name + " " + s.desc + " " + GROUP_LABEL[s.group]).includes(norm(q));
      return inGroup && inQuery;
    });

    list.replaceChildren(...items.map(serviceCard));
    empty.hidden = items.length > 0;
    status.textContent = items.length ? `${fmt(items.length)} خدمت نمایش داده می‌شود` : "";
  }

  const GROUP_ICON = {
    internal: '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false"><path d="M9 4v8a6 6 0 0 0 12 0V4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M15 18v3a6 6 0 0 0 12 0v-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="27" cy="15" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="9" cy="4" r="1.4" fill="currentColor"/><circle cx="21" cy="4" r="1.4" fill="currentColor"/></svg>',
    heart: '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false"><path d="M16 27S4 19.5 4 11.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 12 3.5C28 19.5 16 27 16 27z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 16h5l2-3.5 3 7 2-3.5h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    dental: '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false"><path d="M10.5 4.5c2.3 0 3.4 1.3 5.5 1.3s3.2-1.3 5.5-1.3c3.6 0 6 2.9 5.6 7-.3 3.2-1.9 5.1-2.6 8.4-.6 2.9-1 7.6-3.4 7.6-2.6 0-2.4-7-5.1-7s-2.5 7-5.1 7c-2.4 0-2.8-4.7-3.4-7.6-.7-3.3-2.3-5.2-2.6-8.4-.4-4.1 2-7 5.6-7z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 9.5c1.6.6 3.3.9 5 .9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".6"/></svg>',
  };

  const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function serviceCard(s) {
    const row = el("li", "service-row");
    row.dataset.group = s.group;
    const icon = el("span", "service-icon");
    icon.innerHTML = GROUP_ICON[s.group];
    const words = el("div", "service-words");
    words.append(el("h3", null, s.name), el("p", null, s.desc));
    const price = el("p", "service-price");
    price.append("از ", el("strong", "num", toman(s.price)), el("small", null, `${fmt(s.minutes)} دقیقه`));
    const btn = el("button", "service-book");
    btn.type = "button";
    btn.dataset.pickService = s.id;
    btn.setAttribute("aria-label", `رزرو ${s.name}`);
    btn.innerHTML = `<span>رزرو</span>${ARROW}`;
    row.append(icon, words, price, btn);
    return row;
  }

  function bindServiceFilters() {
    $$(".chip[data-group]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.group = chip.dataset.group;
        $$(".chip[data-group]").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        renderServices();
      });
    });
    $("#service-search").addEventListener("input", (e) => {
      state.query = e.target.value;
      renderServices();
    });
  }

  /* ---------- Free times at a glance (second look): one tap fills the whole booking form ---------- */

  function bindQuick() {
    const days = $("#quick-days"), list = $("#quick-list");
    const open = [];
    for (let i = 0; i < 10 && open.length < 5; i++) {
      const date = tehranDatePlus(i);
      const free = DOCTORS.filter((d) => d.days.includes(weekIndexOf(date)))
        .map((d) => ({ d, slots: slotsFor(d, date, i === 0).filter((x) => !x.taken) })).filter((x) => x.slots.length);
      if (free.length) open.push({ i, date, free });
    }
    const show = (day, button) => {
      $$("button", days).forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      list.replaceChildren(...day.free.map(({ d, slots }, n) => {
        const row = el("li");
        row.style.setProperty("--n", n);
        const face = el("span", "quick-face");
        face.setAttribute("aria-hidden", "true");
        face.innerHTML = portraitSVG(d.id, "q");
        const who = el("div", "quick-who");
        who.append(el("strong", null, d.name), el("small", null, d.role));
        const times = el("div", "quick-times");
        const step = Math.max(1, Math.floor(slots.length / 3));
        [0, 1, 2].map((k) => slots[k * step]).filter(Boolean).forEach((x) => {
          const b = el("button", "num", timeLabel(x.h, x.m));
          b.type = "button";
          b.setAttribute("aria-label", `${d.name}، ساعت ${timeLabel(x.h, x.m)}`);
          b.addEventListener("click", () => {
            setService(d.services[0]);
            const tick = (name, value) => { const r = $(`input[name="${name}"][value="${value}"]`, dom.form); if (r) r.checked = true; };
            tick("doctor", d.id); setDoctor(d.id);
            booking.day = day.date.toISOString().slice(0, 10); tick("day", booking.day); renderTimeChoices();
            booking.time = x.value; tick("time", x.value); updateSummary();
            scrollToBooking();
            dom.name.focus({ preventScroll: true });
          });
          times.append(b);
        });
        row.append(face, who, times);
        return row;
      }));
    };
    open.forEach((day, n) => {
      const b = el("button");
      b.type = "button";
      b.append(el("small", null, day.i === 0 ? "امروز" : day.i === 1 ? "فردا" : fmtWeekday.format(day.date)), el("b", null, fmtDayNumber.format(day.date)));
      b.addEventListener("click", () => show(day, b));
      days.append(b);
      if (!n) show(day, b);
    });
  }

  /* ---------- Doctors ---------- */

  function nextOpenDay(doctor) {
    for (let i = 0; i < 14; i++) {
      const date = tehranDatePlus(i);
      if (doctor.days.includes(weekIndexOf(date))) {
        const slots = slotsFor(doctor, date, i === 0);
        if (slots.some((s) => !s.taken)) return date;
      }
    }
    return null;
  }

  // Illustrated portrait, drawn in the same soft flat-painted style as the clinic artwork.
  function portraitSVG(id, mark = "p") {
    const c = LOOKS[id];
    const u = id.replace("d-", mark);
    const eyes = `
      <path d="M41.6 49.6q3-2.2 6 0M52.4 49.6q3-2.2 6 0" fill="none" stroke="${c.hair}" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="44.8" cy="54.2" rx="1.6" ry="2" fill="#2a1d17"/><ellipse cx="55.2" cy="54.2" rx="1.6" ry="2" fill="#2a1d17"/>
      <circle cx="45.3" cy="53.5" r=".5" fill="#fff"/><circle cx="55.7" cy="53.5" r=".5" fill="#fff"/>
      <path d="M50 56.5q-1.6 4.2.9 4.8" fill="none" stroke="${c.skinShade}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M45.6 64.2q4.4 3.4 8.8 0" fill="none" stroke="#a24d3c" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="41.5" cy="60.5" rx="3.2" ry="2" fill="#e8907b" opacity=".32"/><ellipse cx="58.5" cy="60.5" rx="3.2" ry="2" fill="#e8907b" opacity=".32"/>`;
    const glasses = c.glasses ? `<g fill="none" stroke="#3b3a36" stroke-width="1.2"><rect x="39.6" y="50.4" width="10" height="7.6" rx="3.4"/><rect x="50.4" y="50.4" width="10" height="7.6" rx="3.4"/><path d="M49.6 53.4h.8"/></g>` : "";
    const coat = `
      <path d="M8 124c2-20 12-33 28-37l14 8 14-8c16 4 26 17 28 37z" fill="url(#${u}-coat)"/>
      <path d="M36 87l14 22 14-22-6-2-8 8-8-8z" fill="${c.shirt}"/>
      <path d="M36 87l8 34-12-8 2-14-8-6zM64 87l-8 34 12-8-2-14 8-6z" fill="#fff" opacity=".9"/>
      <path d="M40 90c-4 10-2 20 6 22M60 90c4 10 2 20-6 22" fill="none" stroke="#28504c" stroke-width="2" stroke-linecap="round"/>
      <circle cx="46" cy="113" r="3" fill="url(#${u}-steel)" stroke="#28504c" stroke-width="1"/>`;
    let head;
    if (c.kind === "f") {
      head = `
        <path d="M50 26c-15 0-21 12-21 25 0 9-4 17-11 25 8 8 20 12 32 12s24-4 32-12c-7-8-11-16-11-25 0-13-6-25-21-25z" fill="url(#${u}-cover)"/>
        <ellipse cx="50" cy="56" rx="13.2" ry="16" fill="url(#${u}-skin)"/>
        <path d="M37 50c2-9 8-13 13-13s11 4 13 13c-3-5-8-8-13-8s-10 3-13 8z" fill="${c.hair}"/>
        <path d="M36 52c0-12 6-20 14-20s14 8 14 20" fill="none" stroke="${c.coverShade}" stroke-width="2.4" opacity=".7"/>
        <path d="M22 78c8 7 18 10 28 10s20-3 28-10" fill="none" stroke="${c.coverShade}" stroke-width="2" opacity=".55"/>`;
    } else {
      head = `
        <path d="M44 66h12v16q-6 5-12 0z" fill="${c.skinShade}"/>
        <ellipse cx="35.6" cy="56" rx="2.6" ry="4" fill="${c.skinShade}"/><ellipse cx="64.4" cy="56" rx="2.6" ry="4" fill="${c.skinShade}"/>
        <ellipse cx="50" cy="54" rx="14" ry="17" fill="url(#${u}-skin)"/>
        ${c.beard ? `<path d="M36.5 56c.5 12 6.5 17.5 13.5 17.5S63 68 63.5 56c-2 6-3.5 7-6.5 7.4-2.4-1.6-4.6-2-7-2s-4.6.4-7 2c-3-.4-4.5-1.4-6.5-7.4z" fill="${c.hair}" opacity=".85"/>` : ""}
        <path d="M35.5 52c-1.5-13 5-20 14.5-20 9 0 16 6 14.5 20-1.6-6-3.5-9.5-6-11-4 2.4-10 3.2-17 1.2-3 1.6-5 4.8-6 9.8z" fill="${c.hair}"/>`;
    }
    return `<svg viewBox="18 24 64 80" width="320" height="400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="${u}-bg" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c.bg1}"/><stop offset="1" stop-color="${c.bg2}"/></radialGradient>
        <linearGradient id="${u}-coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6e2"/></linearGradient>
        <radialGradient id="${u}-skin" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="${c.skin}"/><stop offset=".75" stop-color="${c.skin}"/><stop offset="1" stop-color="${c.skinShade}"/></radialGradient>
        <linearGradient id="${u}-cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.cover || c.hair}"/><stop offset="1" stop-color="${c.coverShade || c.hair}"/></linearGradient>
        <linearGradient id="${u}-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f5"/><stop offset="1" stop-color="#9fb0ab"/></linearGradient>
      </defs>
      <rect width="100" height="120" fill="url(#${u}-bg)"/>
      <path d="M66 20h20v56H66z" fill="#fff" opacity=".22"/>
      <path d="M70 20v56M66 46h20" stroke="#fff" stroke-width="1.2" opacity=".35"/>
      <ellipse cx="50" cy="104" rx="42" ry="10" fill="#0b3a38" opacity=".08"/>
      ${coat}
      ${head}
      ${eyes}
      ${glasses}
    </svg>`;
  }

  function renderDoctors() {
    const list = $("#doctor-list");
    list.replaceChildren(
      ...DOCTORS.map((d) => {
        const card = el("li", "doctor-card");
        const photo = el("div", "doctor-photo");
        photo.setAttribute("aria-hidden", "true");
        photo.innerHTML = portraitSVG(d.id);
        const titles = el("div", "doctor-titles");
        titles.append(el("h3", null, d.name), el("p", "doctor-role", d.role));
        photo.append(titles);

        // The whole week, with the days this doctor is here lit.
        const days = el("ul", "doctor-days");
        days.setAttribute("aria-label", "روزهای حضور");
        WEEK.forEach((name, i) => {
          const on = d.days.includes(i), day = el("li", on ? "is-on" : null, name === "پنجشنبه" ? "پ" : name[0]);
          if (on) day.setAttribute("aria-label", name); else day.setAttribute("aria-hidden", "true");
          days.append(day);
        });

        const next = nextOpenDay(d);
        const nextLine = el("p", "doctor-next");
        if (next) nextLine.append(el("small", null, "نزدیک‌ترین نوبت"), el("strong", null, fmtFull.format(next)));
        else nextLine.textContent = "فعلاً نوبت خالی ندارد";

        const btn = el("button", "btn btn-dark", "رزرو");
        btn.insertAdjacentHTML("beforeend", ARROW);
        btn.type = "button";
        btn.dataset.pickDoctor = d.id;
        btn.setAttribute("aria-label", `رزرو نوبت با ${d.name}`);

        const foot = el("div", "doctor-foot");
        foot.append(nextLine, btn);
        const body = el("div", "doctor-body");
        body.append(el("p", "doctor-bio", d.bio), days, foot);
        card.append(photo, body);
        return card;
      })
    );
  }

  /* ---------- Booking ---------- */

  const booking = { service: null, doctor: null, day: null, time: null };

  const dom = {};

  function cacheBookingDom() {
    dom.form = $("#booking-form");
    dom.service = $("#service-select");
    dom.doctorStep = $("#doctor-step");
    dom.dayStep = $("#day-step");
    dom.timeStep = $("#time-step");
    dom.doctors = $("#doctor-choices");
    dom.days = $("#day-choices");
    dom.times = $("#time-choices");
    dom.name = $("#patient-name");
    dom.phone = $("#patient-phone");
    dom.nameError = $("#name-error");
    dom.phoneError = $("#phone-error");
    dom.formError = $("#form-error");
    dom.success = $("#booking-success");
    dom.summary = $$("[data-summary]");
    dom.hints = {
      doctor: $('[data-hint="doctor"]'),
      day: $('[data-hint="day"]'),
      time: $('[data-hint="time"]'),
    };
  }

  function fillServiceSelect() {
    Object.keys(GROUP_LABEL).forEach((group) => {
      const og = document.createElement("optgroup");
      og.label = GROUP_LABEL[group];
      SERVICES.filter((s) => s.group === group).forEach((s) => {
        const o = el("option", null, `${s.name} (از ${toman(s.price)})`);
        o.value = s.id;
        og.append(o);
      });
      dom.service.append(og);
    });
  }

  function choice(type, name, value, className, labelNodes, disabled) {
    const label = el("label", `choice ${className}`);
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    input.disabled = !!disabled;
    const card = el("span", "choice-card");
    card.append(...labelNodes);
    label.append(input, card);
    return label;
  }

  function slotsFor(doctor, date, isToday) {
    const now = tehranNow();
    const out = [];
    const closeAt = Math.min(doctor.end, HOURS[weekIndexOf(date)] ? HOURS[weekIndexOf(date)].close : doctor.end);
    for (let h = doctor.start; h < closeAt; h++) {
      for (const m of [0, 30]) {
        const key = `${doctor.id}-${date.toISOString().slice(0, 10)}-${h}:${m}`;
        const past = isToday && (h * 60 + m <= now.hour * 60 + now.minute + 30);
        out.push({ h, m, value: `${pad(h)}:${pad(m)}`, taken: past || isTaken(key) });
      }
    }
    return out;
  }

  function renderDoctorChoices() {
    dom.doctors.replaceChildren();
    const service = serviceById(booking.service);
    dom.doctorStep.disabled = !service;
    dom.hints.doctor.hidden = !!service;
    if (!service) return;
    DOCTORS.filter((d) => d.services.includes(service.id)).forEach((d) => {
      const days = d.days.map((i) => WEEK[i]).join("، ");
      dom.doctors.append(
        choice("radio", "doctor", d.id, "choice-doctor",
          [el("strong", null, d.name), el("small", null, `${d.role} · ${days}`)])
      );
    });
  }

  function renderDayChoices() {
    dom.days.replaceChildren();
    const doctor = doctorById(booking.doctor);
    dom.dayStep.disabled = !doctor;
    dom.hints.day.hidden = !!doctor;
    if (!doctor) return;
    let shown = 0;
    for (let i = 0; i < 21 && shown < 7; i++) {
      const date = tehranDatePlus(i);
      if (!doctor.days.includes(weekIndexOf(date))) continue;
      const slots = slotsFor(doctor, date, i === 0);
      const free = slots.some((s) => !s.taken);
      const iso = date.toISOString().slice(0, 10);
      const nodes = [
        el("span", "day-wd", fmtWeekday.format(date)),
        el("span", "day-no", fmtDayNumber.format(date)),
        el("span", "day-mo", fmtMonth.format(date)),
      ];
      dom.days.append(choice("radio", "day", iso, "choice-day", nodes, !free));
      shown++;
    }
  }

  function renderTimeChoices() {
    dom.times.replaceChildren();
    const doctor = doctorById(booking.doctor);
    dom.timeStep.disabled = !(doctor && booking.day);
    dom.hints.time.hidden = !!(doctor && booking.day);
    if (!doctor || !booking.day) return;
    const date = new Date(booking.day + "T12:00:00Z");
    const today = tehranDatePlus(0).toISOString().slice(0, 10) === booking.day;
    slotsFor(doctor, date, today).forEach((s) => {
      dom.times.append(choice("radio", "time", s.value, "choice-time", [el("span", "num", timeLabel(s.h, s.m))], s.taken));
    });
  }

  function updateSummary() {
    const service = serviceById(booking.service);
    const doctor = doctorById(booking.doctor);
    const values = {
      service: service && service.name,
      doctor: doctor && doctor.name,
      day: booking.day && fmtFull.format(new Date(booking.day + "T12:00:00Z")),
      time: booking.time && timeLabel(+booking.time.slice(0, 2), +booking.time.slice(3)),
      price: service && "از " + toman(service.price),
    };
    const placeholders = {
      service: "انتخاب نشده", doctor: "انتخاب نشده", day: "انتخاب نشده",
      time: "انتخاب نشده", price: "پس از انتخاب خدمت",
    };
    const done = ["service", "doctor", "day", "time"].filter((k) => values[k]).length;
    $("#summary-count").textContent = `${fmt(done)} از ${fmt(4)}`;
    $("#summary-bar").style.width = `${done * 25}%`;
    dom.summary.forEach((dd) => {
      const key = dd.dataset.summary;
      const value = values[key];
      dd.textContent = value || placeholders[key];
      if (value) dd.removeAttribute("data-empty");
      else dd.setAttribute("data-empty", "");
    });
  }

  function setService(id) {
    booking.service = id || null;
    dom.service.value = booking.service || "";
    const service = serviceById(booking.service);
    if (booking.doctor && !(service && doctorById(booking.doctor).services.includes(service.id))) {
      booking.doctor = null;
      booking.day = null;
      booking.time = null;
    }
    renderDoctorChoices();
    if (booking.doctor) {
      const radio = $(`input[name="doctor"][value="${booking.doctor}"]`, dom.doctors);
      if (radio) radio.checked = true;
    }
    renderDayChoices();
    renderTimeChoices();
    updateSummary();
  }

  function setDoctor(id) {
    booking.doctor = id;
    booking.day = null;
    booking.time = null;
    renderDayChoices();
    renderTimeChoices();
    updateSummary();
  }

  function onChoiceChange(e) {
    const input = e.target;
    if (input.name === "doctor") setDoctor(input.value);
    else if (input.name === "day") {
      booking.day = input.value;
      booking.time = null;
      renderTimeChoices();
      updateSummary();
    } else if (input.name === "time") {
      booking.time = input.value;
      updateSummary();
    }
  }

  function scrollToBooking() {
    $("#booking").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  const PHONE_RE = /^09\d{9}$/;

  // Accept Persian and Arabic digits typed on a phone keyboard.
  function normalizeDigits(value) {
    return value
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/\s|-/g, "");
  }

  function setFieldError(input, node, message) {
    node.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function validate() {
    let firstInvalid = null;
    const missing = [];

    if (!booking.service) missing.push("خدمت");
    else if (!booking.doctor) missing.push("پزشک");
    else if (!booking.day) missing.push("روز");
    else if (!booking.time) missing.push("ساعت");

    const nameValue = dom.name.value.trim();
    const nameOk = nameValue.split(/\s+/).filter(Boolean).length >= 2 && nameValue.length >= 5;
    setFieldError(dom.name, dom.nameError, nameOk ? "" : "نام و نام خانوادگی را کامل بنویسید.");
    if (!nameOk) firstInvalid = dom.name;

    const phoneValue = normalizeDigits(dom.phone.value);
    const phoneOk = PHONE_RE.test(phoneValue);
    setFieldError(dom.phone, dom.phoneError,
      phoneOk ? "" : "شماره‌ی موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
    if (!phoneOk && !firstInvalid) firstInvalid = dom.phone;

    dom.formError.textContent = missing.length ? `ابتدا ${missing[0]} را انتخاب کنید.` : "";
    if (missing.length) {
      const stepId = { "خدمت": "service-select", "پزشک": "doctor-step", "روز": "day-step", "ساعت": "time-step" }[missing[0]];
      const target = document.getElementById(stepId);
      firstInvalid = target.matches("fieldset") ? $("input", target) : target;
    }
    if (missing[0] === "خدمت") dom.service.setAttribute("aria-invalid", "true");
    else dom.service.removeAttribute("aria-invalid");

    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  function trackingCode() {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const digits = String(Math.floor(1000 + Math.random() * 9000)).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    return "S" + letters[Math.floor(Math.random() * letters.length)] + "-" + digits;
  }

  function submitBooking(e) {
    e.preventDefault();
    if (!validate()) return;

    const service = serviceById(booking.service);
    const doctor = doctorById(booking.doctor);
    const when = fmtFull.format(new Date(booking.day + "T12:00:00Z"));
    const time = timeLabel(+booking.time.slice(0, 2), +booking.time.slice(3));

    $("#success-text").textContent =
      `${dom.name.value.trim()} عزیز، نوبت «${service.name}» با ${doctor.name} برای ${when} ساعت ${time} ثبت شد.`;
    $("#success-code").textContent = trackingCode();

    dom.form.hidden = true;
    $(".booking-summary").hidden = true;
    dom.success.hidden = false;
    $("#success-title").focus();
    if (window.toast) window.toast("نوبت نمایشی ثبت شد");
  }

  function resetBooking() {
    dom.form.reset();
    Object.assign(booking, { service: null, doctor: null, day: null, time: null });
    [dom.name, dom.phone].forEach((i) => i.removeAttribute("aria-invalid"));
    dom.nameError.textContent = "";
    dom.phoneError.textContent = "";
    dom.formError.textContent = "";
    renderDoctorChoices();
    renderDayChoices();
    renderTimeChoices();
    updateSummary();
    dom.success.hidden = true;
    dom.form.hidden = false;
    $(".booking-summary").hidden = false;
    dom.service.focus();
  }

  function bindBooking() {
    cacheBookingDom();
    fillServiceSelect();
    renderDoctorChoices();
    renderDayChoices();
    renderTimeChoices();
    updateSummary();

    dom.service.addEventListener("change", () => { dom.service.removeAttribute("aria-invalid"); setService(dom.service.value); });
    dom.form.addEventListener("change", onChoiceChange);
    dom.form.addEventListener("submit", submitBooking);
    $("#booking-reset").addEventListener("click", resetBooking);
    dom.name.addEventListener("input", () => setFieldError(dom.name, dom.nameError, ""));
    dom.phone.addEventListener("input", () => setFieldError(dom.phone, dom.phoneError, ""));

    document.addEventListener("click", (e) => {
      const serviceBtn = e.target.closest("[data-pick-service]");
      if (serviceBtn) {
        setService(serviceBtn.dataset.pickService);
        scrollToBooking();
        dom.service.focus({ preventScroll: true });
        return;
      }
      const doctorBtn = e.target.closest("[data-pick-doctor]");
      if (doctorBtn) {
        const doctor = doctorById(doctorBtn.dataset.pickDoctor);
        const current = serviceById(booking.service);
        if (!current || !doctor.services.includes(current.id)) setService(doctor.services[0]);
        const radio = $(`input[name="doctor"][value="${doctor.id}"]`, dom.doctors);
        if (radio) {
          radio.checked = true;
          setDoctor(doctor.id);
        }
        scrollToBooking();
      }
    });
  }

  /* ---------- FAQ ---------- */

  function bindFaq() {
    $$(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        document.getElementById(btn.getAttribute("aria-controls")).hidden = open;
      });
    });
  }

  /* ---------- The organs: thousands of points on a surface that turns, beats and changes shape ---------- */

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mix = (a, b, t) => a + (b - a) * t;
  const ORGAN = {
    heart: { name: "قلب", color: [1, 0.33, 0.27], light: [1, 0.78, 0.68], first: "s-cardio" },
    dental: { name: "دندان", color: [0.86, 0.7, 0.45], light: [1, 0.97, 0.88], first: "s-scale" },
    internal: { name: "داخلی", color: [0.12, 0.68, 0.66], light: [0.72, 1, 0.92], first: "s-visit" },
  };

  // Distance to a tapered rod and to a stretched ball; joined softly they make every organ.
  const rod = (p, a, b, ra, rb) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const t = Math.min(1, Math.max(0, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
    return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - mix(ra, rb, t);
  };
  const ball = (p, c, r) => {
    const k = Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]);
    return (k - 1) * Math.min(r[0], r[1], r[2]);
  };
  const join = (k, ...list) => list.reduce((a, b) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; });
  const chain = (p, pts, r) => { let d = 9; for (let i = 1; i < pts.length; i++) d = Math.min(d, rod(p, pts[i - 1], pts[i], r, r)); return d; };

  const SHAPE = {
    heart(p) {
      const body = join(0.22,
        rod(p, [-0.12, 0.12, 0], [0.3, -0.78, 0.12], 0.56, 0.2),
        rod(p, [0.24, 0.12, 0.05], [0.34, -0.55, 0.14], 0.46, 0.22),
        ball(p, [-0.46, 0.34, 0], [0.34, 0.4, 0.36]),
        ball(p, [0.5, 0.42, -0.08], [0.28, 0.3, 0.3]));
      const aorta = chain(p, [[-0.02, 0.4, 0], [-0.06, 0.86, 0], [0.04, 1.06, -0.03], [0.24, 1.12, -0.08], [0.42, 1.02, -0.14], [0.47, 0.78, -0.2]], 0.15);
      const lung = chain(p, [[0.12, 0.4, 0.26], [0.2, 0.7, 0.2], [0.46, 0.82, 0.08], [0.76, 0.86, 0]], 0.13);
      const cava = rod(p, [-0.44, 0.4, -0.06], [-0.4, 1.12, -0.08], 0.13, 0.12);
      const arms = Math.min(rod(p, [-0.03, 1.05, 0], [-0.12, 1.38, 0.02], 0.07, 0.06), rod(p, [0.13, 1.12, -0.05], [0.12, 1.44, -0.03], 0.06, 0.055), rod(p, [0.3, 1.1, -0.1], [0.36, 1.4, -0.08], 0.06, 0.055));
      return join(0.08, body, aorta, lung, cava, arms);
    },
    dental(p) {
      const crown = join(0.16, ball(p, [0, 0.36, 0], [0.74, 0.52, 0.62]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ball(p, [x * 0.4, 0.68, z * 0.32], [0.3, 0.32, 0.28])));
      const roots = [[-1, 0.3], [1, 0.3], [0, -0.36]].map(([x, z]) => rod(p, [x * 0.36, 0.1, z], [x * 0.5, -1.15, z * 1.2], 0.3, 0.07));
      return join(0.14, crown, ...roots);
    },
    internal(p) {
      const side = (x) => {
        const q = [p[0] * x, p[1], p[2]];
        const lobe = join(0.2, rod(q, [0.5, 0.42, 0], [0.62, -0.62, 0], 0.26, 0.42), ball(q, [0.55, -0.5, 0.02], [0.44, 0.5, 0.42]));
        // The inner edge is hollow, more so on the side of the heart; the floor is cut by the diaphragm.
        return Math.max(lobe, -ball(q, [x > 0 ? 0.02 : 0.08, -0.5, 0.12], [0.3, 0.56, 0.5]), -ball(q, [0.6, -1.42, 0], [0.8, 0.52, 0.8]));
      };
      const pipe = Math.min(rod(p, [0, 1.3, 0], [0, 0.62, 0], 0.115, 0.115), rod(p, [0, 0.62, 0], [0.42, 0.26, 0], 0.1, 0.08), rod(p, [0, 0.62, 0], [-0.42, 0.26, 0], 0.1, 0.08));
      return Math.min(side(1), side(-1), pipe);
    },
  };

  // Drops points in a box and lets them slide onto the surface. Position and normal, six numbers a point.
  const clouds = {};
  function cloud(kind, count) {
    const key = kind + count;
    if (clouds[key]) return clouds[key];
    const f = SHAPE[kind], out = new Float32Array(count * 6), e = 0.004;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0, tries = 0; i < count && tries < count * 40; tries++) {
      const p = [rnd() * 2.6 - 1.3, rnd() * 2.8 - 1.3, rnd() * 1.6 - 0.8];
      let d = f(p);
      if (Math.abs(d) > 0.2) continue;
      let n;
      for (let k = 0; k < 4; k++) {
        n = [f([p[0] + e, p[1], p[2]]) - d, f([p[0], p[1] + e, p[2]]) - d, f([p[0], p[1], p[2] + e]) - d];
        const l = Math.hypot(...n) || 1;
        n = n.map((v) => v / l);
        for (let j = 0; j < 3; j++) p[j] -= n[j] * d;
        d = f(p);
      }
      if (Math.abs(d) > 0.02) continue;
      out.set([p[0], p[1] - 0.08, p[2], ...n], i++ * 6);
    }
    return (clouds[key] = out);
  }

  const VERT = `attribute vec3 pa,na,pb,nb;attribute float r;uniform float k,t,size,wide,turn,tip,up;uniform mediump float beat;uniform vec3 lamp;varying float light,face,seed;
    void main(){
      float w=smoothstep(r*.45,r*.45+.55,k);
      vec3 p=mix(pa,pb,w),n=normalize(mix(na,nb,w)+.0001);
      float loose=sin(w*3.1416);
      p+=n*loose*(.35+r*.9)+vec3(sin(r*40.+t),cos(r*57.+t*1.3),sin(r*91.))*loose*.22;
      p+=n*beat*(.05+.05*smoothstep(.5,-.9,p.y));
      p+=n*.012*sin(t*1.6+r*50.);
      if(r>.965)p+=n*fract(t*.12+r*30.)*.7;
      float c=cos(turn),s=sin(turn);p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;
      c=cos(tip);s=sin(tip);p.yz=mat2(c,s,-s,c)*p.yz;n.yz=mat2(c,s,-s,c)*n.yz;
      float z=4.2-p.z;gl_Position=vec4(p.x*2.62/(z*wide),p.y*2.62/z+up,0.,1.);
      face=smoothstep(-.25,.5,n.z);light=pow(max(dot(n,normalize(lamp)),0.),1.6)+pow(1.-abs(n.z),3.)*.7;seed=r;
      gl_PointSize=size*(.55+r*.75)*(5.2/z)*(.55+.6*face);
    }`;
  const FRAG = `precision mediump float;uniform vec3 low,high;uniform float beat;varying float light,face,seed;
    void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
      vec3 c=mix(low*.55,low,clamp(light*1.6+.2,0.,1.));c=mix(c,high,clamp(light*1.1-.35+beat*.35,0.,1.));
      float a=smoothstep(.5,.28,d)*(.1+.9*face)*(seed>.965?.45:1.);gl_FragColor=vec4(c*a,a);}`;

  /** One stage. `show(kind)` changes the organ. */
  function organStage(box, count, lift = 0) {
    const canvas = $("canvas", box);
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) { box.classList.add("is-flat"); return { show() {} }; }
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, text]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, text); gl.compileShader(sh); gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { box.classList.add("is-flat"); return { show() {} }; }
    gl.useProgram(prog);
    const u = {};
    ["k", "t", "beat", "size", "wide", "turn", "tip", "up", "lamp", "low", "high"].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
    const fill = (names, data, width) => {
      const buf = names.buf || (names.buf = gl.createBuffer());
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      names.forEach((n, i) => {
        const at = gl.getAttribLocation(prog, n);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, width, gl.FLOAT, false, names.length * width * 4, i * width * 4);
      });
    };
    const A = ["pa", "na"], B = ["pb", "nb"];
    fill(["r"], Float32Array.from({ length: count }, (_, i) => ((i * 0.61803) % 1)), 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let from = "heart", to = "heart", began = -1e9, on = false, busy = false, dots = count;
    let spin = 0, drag = null, extra = 0, speed = 0, lean = 0, tipTo = 0, frames = 0, sum = 0, last = 0;
    fill(A, cloud(from, count), 3); fill(B, cloud(to, count), 3);

    const fit = () => {
      const sharp = Math.min(devicePixelRatio || 1, 2), w = Math.round(box.clientWidth * sharp), h = Math.round(box.clientHeight * sharp);
      if (!w || !h) return;
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform1f(u.wide, w / h);
      gl.uniform1f(u.up, lift);
      gl.uniform1f(u.size, Math.max(1.6, h / 215));
      if (!on || calm) draw(performance.now());
    };

    function draw(now) {
      const t = now / 1000, k = calm ? 1 : Math.min(1, (now - began) / 1500), e = 1 - Math.pow(1 - k, 2.2);
      const c0 = ORGAN[from], c1 = ORGAN[to];
      gl.uniform1f(u.k, e);
      gl.uniform1f(u.t, calm ? 1 : t);
      gl.uniform1f(u.beat, calm ? 0 : beatOf(to, t));
      gl.uniform1f(u.turn, (calm ? 0.35 : 0.3 + Math.sin(t * 0.45) * 0.55 + spin) + extra + lean * 0.5 + (1 - k) * 2.4);
      gl.uniform1f(u.tip, (calm ? 0.1 : 0.1 + Math.sin(t * 0.6) * 0.05) + tipTo * 0.25);
      gl.uniform3f(u.lamp, -0.5 + lean * 0.9, 0.65, 0.75);
      gl.uniform3fv(u.low, c0.color.map((v, i) => mix(v, c1.color[i], e)));
      gl.uniform3fv(u.high, c0.light.map((v, i) => mix(v, c1.light[i], e)));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, dots);
    }
    function loop(now) {
      if (!on || document.hidden) { busy = false; last = 0; return; }
      if (last && now - last < 400) { sum += now - last; frames++; }
      last = now;
      // A slow device draws half the points, then a quarter.
      if (frames === 60) { if (sum / frames > 36 && dots > count / 5) dots = dots >> 1; frames = sum = 0; }
      if (!drag) { extra += speed; speed *= 0.95; extra *= 0.985; }
      draw(now);
      requestAnimationFrame(loop);
    }
    const wake = () => { if (!busy && !calm) { busy = true; requestAnimationFrame(loop); } };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); }).observe(box);
    document.addEventListener("visibilitychange", wake);
    new ResizeObserver(fit).observe(box);
    canvas.addEventListener("webglcontextlost", () => { on = false; box.classList.add("is-flat"); });

    if (!calm) {
      box.addEventListener("pointerdown", (e) => { drag = e.clientX; });
      addEventListener("pointermove", (e) => {
        if (drag !== null) { speed = (e.clientX - drag) * 0.008; extra += speed; drag = e.clientX; }
        if (e.pointerType === "mouse") { lean += ((e.clientX / innerWidth) * 2 - 1 - lean) * 0.12; tipTo += ((e.clientY / innerHeight) * 2 - 1 - tipTo) * 0.12; }
      }, { passive: true });
      ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => { drag = null; }));
    }
    return {
      show(kind) {
        if (kind === to) return;
        from = to; to = kind; began = performance.now();
        fill(A, cloud(from, count), 3); fill(B, cloud(to, count), 3);
        if (calm) draw(began);
      },
    };
  }

  // The heart beats twice and rests, the lungs breathe slowly, the tooth is still.
  const bump = (x, at, w) => Math.exp(-Math.pow((x - at) / w, 2));
  function beatOf(kind, t) {
    if (kind === "heart") { const x = (t * 1.12) % 1; return bump(x, 0.16, 0.055) + 0.55 * bump(x, 0.36, 0.07); }
    if (kind === "internal") return 0.8 + 0.8 * Math.sin(t * 1.5);
    return 0;
  }

  /* The line behind the organ: a heartbeat, a breath or a calm trace, in the same rhythm. */
  function traceLine(canvas, kindNow) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, on = false, busy = false, blend = { heart: 1, dental: 0, internal: 0 };
    const pulse = (x) => 0.1 * bump(x, 0.02, 0.03) - 0.16 * bump(x, 0.11, 0.012) + bump(x, 0.16, 0.013) - 0.34 * bump(x, 0.2, 0.014) + 0.2 * bump(x, 0.38, 0.045);
    const y = (t) => blend.heart * pulse((((t * 1.12) % 1) + 1) % 1) + blend.internal * 0.34 * Math.sin(t * 1.5) + blend.dental * 0.06 * Math.sin(t * 5);
    function draw(now) {
      const t = calm ? 1.3 : now / 1000, kind = kindNow();
      for (const k in blend) blend[k] += ((k === kind ? 1 : 0) - blend[k]) * (calm ? 1 : 0.05);
      const c = ORGAN[kind].color.map((v) => Math.round(v * 255)).join(",");
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},.12)`);
      ctx.strokeStyle = g; ctx.lineJoin = "round";
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) ctx.lineTo(x, h * 0.55 - y(t - (w - x) / 330) * h * 0.4);
      ctx.globalAlpha = 0.25; ctx.lineWidth = 9; ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.stroke();
    }
    const loop = (now) => { if (!on || document.hidden) { busy = false; return; } draw(now); requestAnimationFrame(loop); };
    const wake = () => { if (!busy && !calm) { busy = true; requestAnimationFrame(loop); } };
    new ResizeObserver(() => { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight; draw(performance.now()); }).observe(canvas);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); }).observe(canvas);
    document.addEventListener("visibilitychange", wake);
  }

  function bindOrgans() {
    const hero = $(".hero"), tabs = $$("[data-organ-tab]");
    const small = innerWidth < 760;
    const main = organStage($("[data-organ-stage]"), small ? 8000 : 18000, small ? 0 : 0.09);
    let now = "heart", timer = 0;

    function pick(kind) {
      now = kind;
      hero.dataset.organ = kind;
      tabs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.organTab === kind)));
      main.show(kind);
      const items = SERVICES.filter((s) => s.group === kind);
      $('[data-dock="price"]').textContent = toman(Math.min(...items.map((s) => s.price)));
      const days = DOCTORS.filter((d) => items.some((s) => d.services.includes(s.id))).map(nextOpenDay).filter(Boolean).sort((a, b) => a - b);
      $('[data-dock="next"]').textContent = days.length ? fmtFull.format(days[0]) : "تماس بگیرید";
      const book = $('[data-dock="book"]');
      book.dataset.pickService = ORGAN[kind].first;
      book.setAttribute("aria-label", `رزرو نوبت ${ORGAN[kind].name}`);
    }
    const stop = () => clearInterval(timer);
    tabs.forEach((b) => b.addEventListener("click", () => { stop(); pick(b.dataset.organTab); }));
    pick("heart");
    traceLine($("[data-line]"), () => now);
    // The three departments take turns until the visitor chooses one.
    if (!calm) {
      const order = ["heart", "dental", "internal"];
      timer = setInterval(() => { if (!document.hidden && hero.getBoundingClientRect().bottom > 200) pick(order[(order.indexOf(now) + 1) % 3]); }, 6000);
      hero.addEventListener("focusin", stop);
    }

    // Beside the price list, on wide screens: the organ of the row under the mouse.
    const side = $("[data-service-stage]");
    if (matchMedia("(min-width: 1000px)").matches) {
      const second = organStage(side, 9000);
      const show = (kind) => { second.show(kind); side.dataset.organ = kind; $("[data-stage-name]").textContent = GROUP_LABEL[kind]; };
      const over = (e) => { const row = e.target.closest(".service-row"); if (row) show(row.dataset.group); };
      $("#service-list").addEventListener("pointerover", over);
      $("#service-list").addEventListener("focusin", over);
      $$(".chip[data-group]").forEach((c) => c.addEventListener("click", () => { if (c.dataset.group !== "all") show(c.dataset.group); }));
    }
  }

  /* The thirty minutes of a visit, counted by scrolling through the full-screen scene. */
  function bindDial() {
    const dial = $("[data-dial]"), box = dial.closest(".mx-story"), text = $("[data-dial-min]");
    let asked = false;
    const mark = () => {
      asked = false;
      const r = box.getBoundingClientRect(), p = Math.min(1, Math.max(0, (44 - r.top) / (r.height - innerHeight)));
      dial.style.setProperty("--p", p.toFixed(4));
      text.textContent = fmt(Math.round(p * 30));
    };
    addEventListener("scroll", () => { if (!asked) { asked = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }


  /* ---------- Init ---------- */

  function init() {
    renderServices();
    bindServiceFilters();
    renderDoctors();
    bindBooking();
    bindFaq();
    renderHoursTable();
    updateOpenStatus();
    const look = document.documentElement.dataset.look;
    if (look === "1") bindOrgans();
    if (look === "2") bindQuick();
    bindDial();
    setInterval(updateOpenStatus, 60 * 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
