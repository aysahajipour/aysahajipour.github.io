/* Bádgir demo: stay bar, rooms, room dialog, guest form, gallery, hero sky.
   No network. Everything is computed from the dates in the page. */
(function () {
  "use strict";

  const DAY = 24 * 60 * 60 * 1000;
  const MAX_NIGHTS = 14;
  const MAX_AHEAD_DAYS = 365;
  const MIN_GUESTS = 1;
  const MAX_GUESTS = 6;

  const num = (n) => (window.fa ? window.fa.num(n) : String(n));
  const toman = (n) => (window.fa ? window.fa.toman(n) : n + " تومان");
  const say = (msg) => {
    if (typeof window.toast === "function") window.toast(msg);
  };

  const $ = (id) => document.getElementById(id);

  /* Rooms: 5 kinds, 11 rooms in total. Prices are tomans per night. */
  const ROOMS = [
    {
      id: "hojre",
      n: 1,
      name: "حجرهٔ کاهگلی",
      tagline: "کوچک، خنک و آرام؛ مناسب دو نفر",
      desc: "اتاقی با سقف گنبدی و دیوارهای کاهگل که تابستان هم خنک می‌ماند. پنجره‌اش رو به حیاط باز می‌شود و صبح‌ها صدای آب استخر می‌آید.",
      price: 3800000,
      units: 3,
      capacity: 2,
      size: 28,
      bed: "یک تخت دونفره",
      view: "حیاط",
      amenities: ["صبحانهٔ سنتی", "کولر گازی بی‌صدا", "حمام با آب گرم", "پتوی پشمی بافت محلی", "چای‌ساز و سماور", "اینترنت پرسرعت"],
      img: "../../demos/photo/hotel-room-1.webp",
      pos: "60% 60%",
      zoom: 1,
    },
    {
      id: "arsi",
      n: 2,
      name: "اتاق ارسی",
      tagline: "درهای چوبی رنگی و نور بعدازظهر",
      desc: "پنجره‌های ارسی نور را رنگی می‌کنند و روی فرش پهن می‌اندازند. اتاق یک نشیمن کوچک دارد و ایوانش رو به باغچهٔ شمشادهاست.",
      price: 4900000,
      units: 3,
      capacity: 3,
      size: 34,
      bed: "یک تخت دونفره و یک تخت تک‌نفره",
      view: "ایوان و باغچه",
      amenities: ["صبحانهٔ سنتی", "کولر گازی بی‌صدا", "نشیمن کوچک", "ایوان خصوصی", "حمام با آب گرم", "اینترنت پرسرعت"],
      img: "../../demos/photo/hotel-room-2.webp",
      pos: "45% 50%",
      zoom: 1,
    },
    {
      id: "badgir",
      n: 3,
      name: "سوئیت بادگیر",
      tagline: "زیر برج باد، با هوای زنده تا صبح",
      desc: "سوئیتی درست زیر بادگیر اصلی. هوای شب از برج پایین می‌آید و بدون برق هم اتاق را خنک نگه می‌دارد. تخت رو به آسمان‌خانه است.",
      price: 6400000,
      units: 2,
      capacity: 3,
      size: 46,
      bed: "یک تخت کینگ و یک نیمکت‌تخت‌شو",
      view: "برج باد و کوه",
      amenities: ["صبحانهٔ سنتی", "تهویهٔ بادگیر", "کولر گازی بی‌صدا", "وان سنگی", "فانوس و پشتی برای ایوان", "اینترنت پرسرعت"],
      img: "../../demos/photo/hotel-room-3.webp",
      pos: "50% 60%",
      zoom: 1,
    },
    {
      id: "hayat",
      n: 4,
      name: "سوئیت حیاط",
      tagline: "یک قدم تا استخر",
      desc: "درِ این سوئیت مستقیم به حاشیهٔ استخر باز می‌شود. دو اتاق خواب جدا دارد و برای دو زوج دوست یا یک خانوادهٔ کوچک مناسب است.",
      price: 7900000,
      units: 2,
      capacity: 4,
      size: 58,
      bed: "یک تخت دونفره و دو تخت تک‌نفره",
      view: "استخر",
      amenities: ["صبحانهٔ سنتی", "دسترسی مستقیم به استخر", "دو اتاق خواب", "کولر گازی بی‌صدا", "نشیمن با فرش دست‌باف", "اینترنت پرسرعت"],
      img: "../../demos/photo/hotel-room-4.webp",
      pos: "50% 50%",
      zoom: 1,
    },
    {
      id: "eyvan",
      n: 5,
      name: "خانهٔ ایوان",
      tagline: "کل یک ضلع حیاط، با ایوان خصوصی",
      desc: "بزرگ‌ترین اتاق بادگیر؛ دو طبقه، با ایوان رو به کوه و آشپزخانهٔ کوچک. برای گروه یا خانواده که می‌خواهند یک ضلع حیاط را داشته باشند.",
      price: 11500000,
      units: 1,
      capacity: 6,
      size: 92,
      bed: "سه تخت دونفره",
      view: "کوه و غروب",
      amenities: ["صبحانهٔ سنتی", "ایوان خصوصی", "آشپزخانهٔ کوچک", "سه حمام", "کولر گازی بی‌صدا", "اینترنت پرسرعت"],
      img: "../../demos/photo/hotel-room-5.webp",
      pos: "55% 50%",
      zoom: 1,
    },
  ];

  const state = {
    guests: 2,
    nights: 2,
    stay: null, // { start: Date, end: Date, nights: number } when the dates are valid
    selectedId: null,
    dialogId: null,
    booking: null,
  };

  /* ---------- Dates ---------- */

  function startOfToday() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function toISO(date) {
    const p = (n) => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + p(date.getMonth() + 1) + "-" + p(date.getDate());
  }

  function parseISO(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!m) return null;
    const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (date.getMonth() !== Number(m[2]) - 1) return null;
    return date;
  }

  function nightsBetween(a, b) {
    return Math.round((b.getTime() - a.getTime()) / DAY);
  }

  /* Jalali helpers. Intl gives us the Persian calendar; we only read its parts. */
  let faParts;
  let jNum;
  try {
    faParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    jNum = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", day: "numeric" });
  } catch (e) {
    faParts = null;
  }

  function parts(date) {
    const out = {};
    if (!faParts) return out;
    faParts.formatToParts(date).forEach((p) => {
      out[p.type] = p.value;
    });
    return out;
  }

  /* { y, m, d } numbers of the Jalali date */
  function jalali(date) {
    const out = {};
    jNum.formatToParts(date).forEach((p) => {
      if (p.type === "year" || p.type === "month" || p.type === "day") out[p.type[0]] = parseInt(p.value, 10);
    });
    return out;
  }

  /* "دوشنبه ۷ دی" */
  function formatShort(date) {
    const p = parts(date);
    return p.weekday ? p.weekday + " " + p.day + " " + p.month : date.toLocaleDateString("fa-IR");
  }

  /* "دوشنبه ۷ دی ۱۴۰۵" */
  function formatDate(date) {
    const p = parts(date);
    return p.weekday ? p.weekday + " " + p.day + " " + p.month + " " + p.year : date.toLocaleDateString("fa-IR");
  }

  function formatDayMonth(date) {
    const p = parts(date);
    return p.day + " " + p.month;
  }

  function weekdayName(date) {
    return parts(date).weekday || "";
  }

  /* Thursday and Friday nights cost 20% more. */
  function isWeekendNight(date) {
    const day = date.getDay();
    return day === 4 || day === 5;
  }

  function nightPrice(room, date) {
    return isWeekendNight(date) ? Math.round(room.price * 1.2) : room.price;
  }

  /* A stable, made-up occupancy so the same dates always show the same result. */
  function bookedOn(room, date) {
    const seed = date.getFullYear() * 400 + (date.getMonth() + 1) * 32 + date.getDate();
    const hash = Math.imul(seed ^ (room.n * 7919), 2654435761) >>> 0;
    const v = ((hash >>> 8) % 100) + (isWeekendNight(date) ? 12 : 0);
    if (v < 62) return 0;
    if (v < 88) return 1;
    if (v < 106) return 2;
    return room.units;
  }

  function evaluate(room) {
    const result = { available: false, reason: "dates", remaining: 0, total: 0, average: 0, weekendNights: 0 };
    if (!state.stay) return result;

    let remaining = room.units;
    let total = 0;
    let weekendNights = 0;
    for (let i = 0; i < state.stay.nights; i += 1) {
      const night = addDays(state.stay.start, i);
      remaining = Math.min(remaining, Math.max(0, room.units - bookedOn(room, night)));
      total += nightPrice(room, night);
      if (isWeekendNight(night)) weekendNights += 1;
    }

    result.total = total;
    result.average = Math.round(total / state.stay.nights);
    result.remaining = remaining;
    result.weekendNights = weekendNights;

    if (state.guests > room.capacity) {
      result.reason = "capacity";
    } else if (remaining <= 0) {
      result.reason = "busy";
    } else {
      result.reason = "ok";
      result.available = true;
    }
    return result;
  }

  function statusText(room, info) {
    if (info.reason === "dates") return "برای دیدن موجودی، تاریخ را انتخاب کنید";
    if (info.reason === "capacity") return "ظرفیت این اتاق " + num(room.capacity) + " نفر است";
    if (info.reason === "busy") return "برای این تاریخ‌ها پر است";
    if (info.remaining <= 2 && room.units > 1) return "فقط " + num(info.remaining) + " اتاق مانده";
    if (room.units === 1) return "آخرین اتاق خالی";
    return num(info.remaining) + " اتاق خالی";
  }

  /* ---------- DOM helper ---------- */

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function listRow(dt, dd, className) {
    const row = el("div", className);
    row.append(el("dt", "", dt), el("dd", "", dd));
    return row;
  }

  /* ---------- Hero: time-of-day switch ---------- */

  const SKY_CAPTIONS = {
    dusk: "غروب: ایوان رو به کوه و آب ساکن استخر",
    blue: "شب: آسمان پرستارهٔ کویر بالای اقامتگاه",
    night: "سوئیت: طاقچه‌ها، تخت کتان و نور فانوس",
  };

  function initSky() {
    const radios = document.querySelectorAll('input[name="sky"]');
    const images = document.querySelectorAll(".hero-img");
    const caption = $("sky-caption");
    const hero = document.querySelector(".hero");

    radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        images.forEach((img) => {
          img.toggleAttribute("data-active", img.dataset.sky === radio.value);
        });
        if (hero) hero.dataset.sky = radio.value;
        if (caption) caption.textContent = SKY_CAPTIONS[radio.value] || "";
      });
    });
  }

  /* ---------- Mobile menu: base.js toggles it, here Esc closes it ---------- */

  function initNavEscape() {
    const toggle = document.querySelector("[data-nav-toggle]");
    if (!toggle) return;
    const nav = $(toggle.getAttribute("aria-controls"));
    if (!nav) return;

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true") return;
      toggle.setAttribute("aria-expanded", "false");
      nav.removeAttribute("data-open");
      toggle.focus();
    });
  }

  /* ---------- Stay bar with a Jalali range picker ---------- */

  const checkIn = $("check-in");
  const checkOut = $("check-out");
  const stayForm = $("stay-form");
  const stayMessage = $("stay-message");
  const guestsValue = $("guests-value");
  const guestsMinus = $("guests-minus");
  const guestsPlus = $("guests-plus");
  const triggerIn = $("trigger-in");
  const triggerOut = $("trigger-out");
  const pop = $("date-pop");
  const calMonths = $("cal-months");
  const calHint = $("cal-hint");
  const calSummary = $("cal-summary");

  const cal = { pick: "in", view: null, hover: null, opener: null };

  function setMessage(text, isError) {
    stayMessage.textContent = text;
    stayMessage.toggleAttribute("data-error", Boolean(isError));
  }

  function clearInvalid() {
    triggerIn.removeAttribute("aria-invalid");
    triggerOut.removeAttribute("aria-invalid");
  }

  /* Returns { ok, message, field } and fills state.stay when the dates are fine. */
  function readStay() {
    const start = parseISO(checkIn.value);
    const end = parseISO(checkOut.value);
    const today = startOfToday();
    const last = addDays(today, MAX_AHEAD_DAYS);

    if (!start) return { ok: false, field: triggerIn, message: "تاریخ ورود را انتخاب کنید." };
    if (start < today) return { ok: false, field: triggerIn, message: "تاریخ ورود نمی‌تواند در گذشته باشد." };
    if (start > last) return { ok: false, field: triggerIn, message: "رزرو تا یک سال آینده امکان‌پذیر است." };
    if (!end) return { ok: false, field: triggerOut, message: "تاریخ خروج را انتخاب کنید." };

    const nights = nightsBetween(start, end);
    if (nights < 1) return { ok: false, field: triggerOut, message: "خروج باید دست‌کم یک شب بعد از ورود باشد." };
    if (nights > MAX_NIGHTS) {
      return { ok: false, field: triggerOut, message: "حداکثر " + num(MAX_NIGHTS) + " شب پشت‌سرهم می‌توانید رزرو کنید." };
    }

    return { ok: true, start, end, nights };
  }

  function stayLine(start, end, nights) {
    return formatShort(start) + " ← " + formatShort(end) + "، " + num(nights) + " شب";
  }

  function paintTriggers() {
    const start = parseISO(checkIn.value);
    const end = parseISO(checkOut.value);
    $("in-value").textContent = start ? formatDayMonth(start) : "انتخاب کنید";
    $("in-sub").textContent = start ? weekdayName(start) + "، از ساعت ۱۴" : "از ساعت ۱۴";
    $("out-value").textContent = end ? formatDayMonth(end) : "انتخاب کنید";
    $("out-sub").textContent = end ? weekdayName(end) + "، تا ساعت ۱۲" : "تا ساعت ۱۲";
    triggerIn.setAttribute("aria-label", "تاریخ ورود: " + (start ? formatDate(start) : "انتخاب نشده"));
    triggerOut.setAttribute("aria-label", "تاریخ خروج: " + (end ? formatDate(end) : "انتخاب نشده"));
  }

  function refresh(quiet) {
    clearInvalid();
    paintTriggers();
    const result = readStay();

    if (!result.ok && quiet) {
      state.stay = null;
      setMessage("روز خروج را در تقویم انتخاب کنید.", false);
    } else if (result.ok) {
      state.stay = { start: result.start, end: result.end, nights: result.nights };
      state.nights = result.nights;
      setMessage(stayLine(result.start, result.end, result.nights) + "، " + num(state.guests) + " مهمان", false);
    } else {
      state.stay = null;
      result.field.setAttribute("aria-invalid", "true");
      setMessage(result.message, true);
    }

    renderRooms();
    renderTicket();
    return result;
  }

  function setGuests(value) {
    state.guests = Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, value));
    guestsValue.textContent = num(state.guests);
    guestsMinus.disabled = state.guests <= MIN_GUESTS;
    guestsPlus.disabled = state.guests >= MAX_GUESTS;
  }

  /* --- calendar --- */

  function monthStart(date) {
    return addDays(date, -(jalali(date).d - 1));
  }

  function nextMonthStart(first) {
    let d = addDays(first, 27);
    const m = jalali(first).m;
    while (jalali(d).m === m) d = addDays(d, 1);
    return d;
  }

  function prevMonthStart(first) {
    return monthStart(addDays(first, -1));
  }

  const WEEK_HEAD = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

  function renderMonth(first) {
    const box = el("div", "cal-month");
    const p = parts(first);
    box.append(el("p", "cal-title", p.month + " " + p.year));

    const grid = el("div", "cal-grid");
    grid.setAttribute("role", "grid");
    WEEK_HEAD.forEach((w, i) => {
      const h = el("span", "cal-wd" + (i >= 5 ? " is-weekend" : ""), w);
      h.setAttribute("aria-hidden", "true");
      grid.append(h);
    });

    const offset = (first.getDay() + 1) % 7; /* Saturday first */
    for (let i = 0; i < offset; i += 1) grid.append(el("span", "cal-pad"));

    const today = startOfToday();
    const last = addDays(today, MAX_AHEAD_DAYS);
    const start = parseISO(checkIn.value);
    const end = parseISO(checkOut.value);
    const rangeEnd = end || (cal.pick === "out" && cal.hover && start && cal.hover > start ? cal.hover : null);
    const m = jalali(first).m;

    for (let d = first; jalali(d).m === m; d = addDays(d, 1)) {
      const iso = toISO(d);
      const btn = el("button", "cal-day num", num(jalali(d).d));
      btn.type = "button";
      btn.dataset.iso = iso;
      btn.setAttribute("aria-label", formatDate(d));
      btn.tabIndex = -1;
      btn.disabled = d < today || d > last || (cal.pick === "out" && start && nightsBetween(start, d) > MAX_NIGHTS);
      if (isWeekendNight(d)) btn.classList.add("is-weekend");
      if (+d === +today) btn.classList.add("is-today");
      if (start && +d === +start) btn.classList.add("is-start");
      if (end && +d === +end) btn.classList.add("is-end");
      if (start && rangeEnd && d > start && d < rangeEnd) btn.classList.add("in-range");
      if (!end && rangeEnd && +d === +rangeEnd) btn.classList.add("is-preview");
      if ((start && +d === +start) || (end && +d === +end)) btn.setAttribute("aria-pressed", "true");
      grid.append(btn);
    }
    box.append(grid);
    return box;
  }

  function renderCalendar(focusIso) {
    if (!cal.view) cal.view = monthStart(parseISO(checkIn.value) || startOfToday());
    const second = nextMonthStart(cal.view);
    calMonths.replaceChildren(renderMonth(cal.view), renderMonth(second));

    const today = startOfToday();
    $("cal-prev").disabled = cal.view <= monthStart(today);
    $("cal-next").disabled = second > addDays(today, MAX_AHEAD_DAYS);

    const start = parseISO(checkIn.value);
    calHint.textContent = cal.pick === "in" ? "روز ورود را انتخاب کنید" : "روز خروج را انتخاب کنید";
    if (cal.pick === "out" && start && cal.hover && cal.hover > start) {
      calSummary.textContent = formatShort(start) + " ← " + formatShort(cal.hover) + "، " + num(nightsBetween(start, cal.hover)) + " شب";
    } else if (state.stay) {
      calSummary.textContent = stayLine(state.stay.start, state.stay.end, state.stay.nights);
    } else if (start) {
      calSummary.textContent = "ورود: " + formatShort(start);
    } else {
      calSummary.textContent = "";
    }

    /* roving tabindex: one day in the grid is tabbable */
    const target =
      (focusIso && calMonths.querySelector('[data-iso="' + focusIso + '"]:not(:disabled)')) ||
      calMonths.querySelector(".cal-day.is-start:not(:disabled)") ||
      calMonths.querySelector(".cal-day:not(:disabled)");
    if (target) {
      target.tabIndex = 0;
      if (focusIso) target.focus();
    }
  }

  function openCalendar(pick, opener) {
    cal.pick = pick;
    cal.hover = null;
    cal.opener = opener;
    const anchor = parseISO(pick === "in" ? checkIn.value : checkOut.value) || parseISO(checkIn.value) || startOfToday();
    cal.view = monthStart(anchor);
    pop.hidden = false;
    triggerIn.setAttribute("aria-expanded", String(pick === "in"));
    triggerOut.setAttribute("aria-expanded", String(pick === "out"));
    triggerIn.toggleAttribute("data-active", pick === "in");
    triggerOut.toggleAttribute("data-active", pick === "out");
    renderCalendar(toISO(anchor));
    window.reveal(pop);
  }

  function closeCalendar(returnFocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    [triggerIn, triggerOut].forEach((t) => {
      t.setAttribute("aria-expanded", "false");
      t.removeAttribute("data-active");
    });
    if (returnFocus && cal.opener) cal.opener.focus();
  }

  function pickDay(iso) {
    const date = parseISO(iso);
    const start = parseISO(checkIn.value);
    if (cal.pick === "in" || !start || date <= start) {
      checkIn.value = iso;
      checkOut.value = "";
      cal.pick = "out";
      cal.hover = null;
      triggerIn.removeAttribute("data-active");
      triggerOut.setAttribute("data-active", "");
      refresh(true);
      renderCalendar(iso);
      return;
    }
    if (nightsBetween(start, date) > MAX_NIGHTS) {
      calSummary.textContent = "حداکثر " + num(MAX_NIGHTS) + " شب پشت‌سرهم.";
      return;
    }
    checkOut.value = iso;
    refresh();
    closeCalendar(false);
    triggerOut.focus();
  }

  function initCalendar() {
    triggerIn.addEventListener("click", () => {
      if (!pop.hidden && cal.pick === "in") closeCalendar(false);
      else openCalendar("in", triggerIn);
    });
    triggerOut.addEventListener("click", () => {
      if (!pop.hidden && cal.pick === "out") closeCalendar(false);
      else openCalendar(parseISO(checkIn.value) ? "out" : "in", triggerOut);
    });
    $("cal-prev").addEventListener("click", () => {
      cal.view = prevMonthStart(cal.view);
      renderCalendar();
    });
    $("cal-next").addEventListener("click", () => {
      cal.view = nextMonthStart(cal.view);
      renderCalendar();
    });
    calMonths.addEventListener("click", (e) => {
      const day = e.target.closest(".cal-day");
      if (day && !day.disabled) pickDay(day.dataset.iso);
    });
    calMonths.addEventListener("mouseover", (e) => {
      const day = e.target.closest(".cal-day");
      if (!day || day.disabled || cal.pick !== "out") return;
      const d = parseISO(day.dataset.iso);
      if (cal.hover && +cal.hover === +d) return;
      cal.hover = d;
      renderCalendar();
    });
    calMonths.addEventListener("keydown", (e) => {
      const day = e.target.closest(".cal-day");
      if (!day) return;
      /* right-to-left grid: ArrowLeft moves forward in time */
      const step = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
      if (!step) return;
      e.preventDefault();
      let next = addDays(parseISO(day.dataset.iso), step);
      const second = nextMonthStart(cal.view);
      if (next < cal.view) cal.view = prevMonthStart(cal.view);
      else if (next >= nextMonthStart(second)) cal.view = second;
      if (cal.pick === "out") cal.hover = next;
      renderCalendar(toISO(next));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !pop.hidden) {
        e.stopPropagation();
        closeCalendar(true);
      }
    });
    document.addEventListener("pointerdown", (e) => {
      if (pop.hidden) return;
      if (pop.contains(e.target) || triggerIn.contains(e.target) || triggerOut.contains(e.target)) return;
      closeCalendar(false);
    });
  }

  function initStayBar() {
    const today = startOfToday();
    checkIn.value = toISO(addDays(today, 14));
    checkOut.value = toISO(addDays(today, 14 + state.nights));
    setGuests(state.guests);
    initCalendar();

    guestsMinus.addEventListener("click", () => {
      setGuests(state.guests - 1);
      refresh();
    });

    guestsPlus.addEventListener("click", () => {
      setGuests(state.guests + 1);
      refresh();
    });

    stayForm.addEventListener("submit", (e) => {
      e.preventDefault();
      closeCalendar(false);
      const result = refresh();
      if (!result.ok) {
        result.field.focus();
        return;
      }
      $("rooms").scrollIntoView();
    });
  }

  /* ---------- Rooms list ---------- */

  const roomList = $("room-list");
  const roomsCount = $("rooms-count");

  function roomImage(room, className) {
    const img = el("img", className);
    img.src = room.img.replace(".webp", "-800.webp");
    img.alt = "";
    img.width = 300;
    img.height = 400;
    img.loading = "lazy";
    img.style.setProperty("--pos", room.pos);
    img.style.setProperty("--zoom", room.zoom || 1);
    return img;
  }

  function renderRooms() {
    roomList.textContent = "";
    let freeKinds = 0;

    ROOMS.forEach((room) => {
      const info = evaluate(room);
      if (info.available) freeKinds += 1;

      const item = el("li", "room");
      item.dataset.room = room.id;
      item.dataset.available = String(info.available);
      if (state.selectedId === room.id) item.dataset.selected = "";

      const media = el("div", "room-media");
      media.append(roomImage(room, "room-thumb"));

      const body = el("div", "room-body");
      const name = el("h3", "room-name", room.name);
      const tagline = el("p", "room-tagline", room.tagline);
      const meta = el("ul", "room-meta");
      [num(room.size) + " متر", "تا " + num(room.capacity) + " نفر", room.bed].forEach((t) => meta.append(el("li", "", t)));
      body.append(name, tagline, meta);

      const side = el("div", "room-side");
      const price = el("div", "room-price num");
      if (state.stay) {
        price.append(el("span", "room-total", toman(info.total)));
        let note = num(state.stay.nights) + " شب، هر شب حدود " + toman(info.average);
        if (info.weekendNights > 0) note += "، با " + num(info.weekendNights) + " شب آخر هفته";
        price.append(el("span", "room-per-night", note));
      } else {
        price.append(el("span", "room-total", "از " + toman(room.price)));
        price.append(el("span", "room-per-night", "برای هر شب"));
      }

      const status = el("span", "room-status", statusText(room, info));
      status.dataset.state = info.reason === "ok" ? "free" : info.reason === "dates" ? "unknown" : "busy";

      const actions = el("div", "room-actions");
      if (info.available) {
        const select = el("button", "btn btn-primary", state.selectedId === room.id ? "انتخاب شده" : "انتخاب اتاق");
        select.type = "button";
        select.dataset.select = room.id;
        select.setAttribute("aria-label", "انتخاب " + room.name);
        actions.append(select);
      } else {
        const pill = el("span", "room-full", info.reason === "capacity" ? "ظرفیت " + num(room.capacity) + " نفر" : info.reason === "dates" ? "تاریخ را انتخاب کنید" : "پر است");
        actions.append(pill);
      }
      const details = el("button", "link-btn", "جزئیات اتاق");
      details.type = "button";
      details.dataset.details = room.id;
      details.setAttribute("aria-label", "جزئیات " + room.name);
      actions.append(details);

      side.append(price, actions);
      if (info.available) body.append(status);
      item.append(media, body, side);
      roomList.append(item);
    });

    if (!state.stay) {
      roomsCount.textContent = "تاریخ ورود و خروج را انتخاب کنید تا قیمت دقیق و موجودی را ببینید.";
    } else if (freeKinds === 0) {
      roomsCount.textContent = "برای این تاریخ‌ها و این تعداد مهمان اتاقی خالی نیست؛ تاریخ دیگری را امتحان کنید.";
    } else {
      roomsCount.textContent =
        num(freeKinds) + " گونه اتاق از " + num(ROOMS.length) + " گونه برای " + num(state.stay.nights) + " شب و " + num(state.guests) + " مهمان خالی است.";
    }
  }

  function findRoom(id) {
    return ROOMS.find((room) => room.id === id) || null;
  }

  roomList.addEventListener("click", (e) => {
    const detailsBtn = e.target.closest("[data-details]");
    if (detailsBtn) {
      openRoomDialog(detailsBtn.dataset.details);
      return;
    }
    const selectBtn = e.target.closest("[data-select]");
    if (selectBtn && !selectBtn.disabled) selectRoom(selectBtn.dataset.select);
  });

  /* ---------- Room dialog ---------- */

  const roomDialog = $("room-dialog");
  const dialogSelect = $("dialog-select");

  function openRoomDialog(id) {
    const room = findRoom(id);
    if (!room) return;
    state.dialogId = id;
    const info = evaluate(room);

    const img = $("dialog-img");
    img.src = room.img;
    img.alt = "";
    img.style.setProperty("--pos", room.pos);
    img.style.setProperty("--zoom", 1);

    $("dialog-title").textContent = room.name;
    $("dialog-tagline").textContent = room.tagline;
    $("dialog-desc").textContent = room.desc;

    const facts = $("dialog-facts");
    facts.textContent = "";
    [
      ["مساحت", num(room.size) + " متر"],
      ["ظرفیت", "تا " + num(room.capacity) + " نفر"],
      ["تخت", room.bed],
      ["چشم‌انداز", room.view],
    ].forEach((pair) => {
      const box = el("div");
      box.append(el("dt", "", pair[0]), el("dd", "", pair[1]));
      facts.append(box);
    });

    const amenities = $("dialog-amenities");
    amenities.textContent = "";
    room.amenities.forEach((text) => amenities.append(el("li", "", text)));

    const quote = $("dialog-quote");
    if (!state.stay) {
      quote.textContent = "از " + toman(room.price) + " برای هر شب. برای قیمت دقیق، تاریخ را انتخاب کنید.";
      quote.dataset.state = "unknown";
    } else if (info.reason === "capacity") {
      quote.textContent = "ظرفیت این اتاق " + num(room.capacity) + " نفر است و شما " + num(state.guests) + " مهمان انتخاب کرده‌اید.";
      quote.dataset.state = "busy";
    } else if (info.reason === "busy") {
      quote.textContent = "این اتاق برای " + num(state.stay.nights) + " شب انتخابی شما پر است.";
      quote.dataset.state = "busy";
    } else {
      quote.textContent = num(state.stay.nights) + " شب، جمع " + toman(info.total);
      quote.dataset.state = "free";
    }

    dialogSelect.disabled = !info.available;
    if (typeof roomDialog.showModal === "function") {
      if (!roomDialog.open) roomDialog.showModal();
    } else {
      roomDialog.setAttribute("open", "");
    }
  }

  function closeRoomDialog() {
    if (roomDialog.open) roomDialog.close();
  }

  function initRoomDialog() {
    $("dialog-close").addEventListener("click", closeRoomDialog);

    dialogSelect.addEventListener("click", () => {
      const id = state.dialogId;
      closeRoomDialog();
      if (id) selectRoom(id);
    });

    roomDialog.addEventListener("click", (e) => {
      if (e.target === roomDialog) closeRoomDialog();
    });

    roomDialog.addEventListener("close", () => {
      const id = state.dialogId;
      const opener = id ? roomList.querySelector('[data-details="' + id + '"]') : null;
      if (opener && !state.justSelected) opener.focus();
      state.justSelected = false;
    });
  }

  /* ---------- Selected room: ticket and guest form ---------- */

  const ticket = $("ticket");
  const guestForm = $("guest-form");
  const success = $("success");
  const submitBtn = guestForm.querySelector('button[type="submit"]');

  function currentSelection() {
    const room = findRoom(state.selectedId);
    if (!room) return null;
    return { room, info: evaluate(room) };
  }

  function renderTicket() {
    const selection = currentSelection();
    ticket.textContent = "";
    if (!selection) return;

    const room = selection.room;
    const info = selection.info;

    const media = el("div", "ticket-media");
    media.append(roomImage(room, "ticket-img"));
    const label = el("p", "ticket-label", "اتاق انتخابی شما");
    const name = el("h3", "ticket-room", room.name);
    const change = el("button", "link-btn ticket-change", "تغییر اتاق");
    change.type = "button";
    change.addEventListener("click", () => {
      $("rooms").scrollIntoView();
      const row = roomList.querySelector('[data-select="' + room.id + '"]');
      if (row) row.focus({ preventScroll: true });
    });

    const head = el("div", "ticket-head");
    head.append(label, name, el("p", "ticket-tagline", room.tagline));

    const list = el("dl", "ticket-list");
    if (state.stay) {
      list.append(
        listRow("ورود", formatDate(state.stay.start)),
        listRow("خروج", formatDate(state.stay.end)),
        listRow("مدت و مهمان", num(state.stay.nights) + " شب، " + num(state.guests) + " مهمان")
      );
    } else {
      list.append(listRow("تاریخ", "انتخاب نشده"));
    }

    ticket.append(media, head, list);

    if (state.stay) {
      const total = el("div", "ticket-total num");
      total.append(el("span", "", "جمع کل"), el("strong", "", toman(info.total)));
      ticket.append(total);
    }

    let warning = "";
    if (info.reason === "dates") warning = "تاریخ اقامت معتبر نیست. آن را در بالای صفحه اصلاح کنید.";
    if (info.reason === "capacity") warning = "این اتاق برای " + num(state.guests) + " مهمان جا ندارد. اتاق دیگری انتخاب کنید یا تعداد مهمان را کم کنید.";
    if (info.reason === "busy") warning = "این اتاق برای تاریخ‌های تازه پر است. تاریخ یا اتاق را عوض کنید.";
    if (warning) {
      const note = el("p", "ticket-warning", warning);
      note.setAttribute("role", "alert");
      ticket.append(note);
    }
    ticket.append(change, el("p", "ticket-note", "لغو رایگان تا ۴۸ ساعت قبل از ورود، صبحانه شامل قیمت است"));

    submitBtn.disabled = !info.available;
  }

  function selectRoom(id) {
    const room = findRoom(id);
    if (!room) return;
    const info = evaluate(room);
    if (!info.available) {
      say("این اتاق برای تاریخ‌های انتخابی در دسترس نیست.");
      return;
    }

    state.selectedId = id;
    state.justSelected = true;
    state.booking = null;
    success.hidden = true;
    guestForm.hidden = false;
    $("reserve").hidden = false;
    renderTicket();
    renderRooms();
    say("«" + room.name + "» انتخاب شد.");

    const heading = $("reserve-title");
    $("reserve").scrollIntoView();
    heading.focus({ preventScroll: true });
  }

  /* ---------- Guest form validation ---------- */

  const fields = {
    name: { input: $("guest-name"), error: $("guest-name-error") },
    phone: { input: $("guest-phone"), error: $("guest-phone-error") },
    email: { input: $("guest-email"), error: $("guest-email-error") },
    arrival: { input: $("guest-arrival"), error: $("guest-arrival-error") },
    terms: { input: $("guest-terms"), error: $("guest-terms-error") },
  };

  function normalizeDigits(text) {
    return text
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  }

  function validators() {
    return {
      name(value) {
        const clean = value.replace(/\s+/g, " ").trim();
        if (!clean) return "نام و نام خانوادگی را بنویسید.";
        if (!/^[\p{L}‌.'\-\s]+$/u.test(clean)) return "نام فقط باید شامل حروف باشد.";
        const parts = clean.split(" ").filter((part) => part.length >= 2);
        if (parts.length < 2) return "نام و نام خانوادگی را کامل بنویسید.";
        return "";
      },
      phone(value) {
        const clean = normalizeDigits(value).replace(/[\s\-()]/g, "").replace(/^(\+98|0098)/, "0");
        if (!clean) return "شمارهٔ موبایل را بنویسید.";
        if (!/^09\d{9}$/.test(clean)) return "شمارهٔ موبایل را به شکل ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.";
        return "";
      },
      email(value) {
        const clean = value.trim();
        if (!clean) return "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) return "نشانی ایمیل درست نیست.";
        return "";
      },
      arrival(value) {
        return value ? "" : "زمان تقریبی رسیدن را انتخاب کنید.";
      },
      terms(_, input) {
        return input.checked ? "" : "برای ثبت رزرو باید قوانین لغو را بپذیرید.";
      },
    };
  }

  const rules = validators();

  const arrivalGroup = $("arrival-group");
  const arrivalRadios = Array.from(document.querySelectorAll('input[name="arrival-choice"]'));

  function setFieldError(key, message) {
    const field = fields[key];
    field.error.textContent = message;
    const target = key === "arrival" ? arrivalGroup : field.input;
    if (message) target.setAttribute("aria-invalid", "true");
    else target.removeAttribute("aria-invalid");
  }

  function checkField(key) {
    const message = rules[key](fields[key].input.value, fields[key].input);
    setFieldError(key, message);
    return message === "";
  }

  function initGuestForm() {
    arrivalRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        fields.arrival.input.value = radio.value;
        checkField("arrival");
      });
    });

    Object.keys(fields).forEach((key) => {
      if (key === "arrival") return;
      const input = fields[key].input;
      const evt = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "blur";
      input.addEventListener(evt, () => checkField(key));
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") checkField(key);
      });
    });

    guestForm.addEventListener("submit", (e) => {
      e.preventDefault();

      let firstInvalid = null;
      Object.keys(fields).forEach((key) => {
        if (!checkField(key) && !firstInvalid) firstInvalid = key === "arrival" ? arrivalRadios[0] : fields[key].input;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        say("چند خانه نیاز به اصلاح دارد.");
        return;
      }

      const selection = currentSelection();
      if (!selection || !selection.info.available || !state.stay) {
        renderTicket();
        say("اتاق یا تاریخ انتخابی دیگر معتبر نیست.");
        return;
      }

      completeBooking(selection);
    });

    $("new-booking").addEventListener("click", resetBooking);
  }

  function completeBooking(selection) {
    const room = selection.room;
    const code = "BD-" + String(Math.floor(100000 + Math.random() * 900000)).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    const name = fields.name.input.value.replace(/\s+/g, " ").trim();

    state.booking = { code, roomId: room.id };

    const codeEl = $("success-code");
    codeEl.textContent = code;
    codeEl.setAttribute("dir", "ltr");
    $("success-guest").textContent = name;
    $("success-room").textContent = room.name;
    $("success-in").textContent = formatDate(state.stay.start);
    $("success-out").textContent = formatDate(state.stay.end);
    $("success-meta").textContent = num(state.stay.nights) + " شب، " + num(state.guests) + " مهمان";
    $("success-total").textContent = toman(selection.info.total);

    guestForm.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    window.reveal(success);
    say("رزرو نمایشی ثبت شد. کد پیگیری: " + code);
  }

  function resetBooking() {
    guestForm.reset();
    Object.keys(fields).forEach((key) => setFieldError(key, ""));
    state.selectedId = null;
    state.booking = null;
    success.hidden = true;
    guestForm.hidden = true;
    submitBtn.disabled = false;
    $("reserve").hidden = true;
    arrivalRadios.forEach((r) => (r.checked = false));
    renderTicket();
    renderRooms();
    $("rooms").scrollIntoView();
  }

  /* ---------- Gallery and lightbox ---------- */

  const lightbox = $("lightbox");
  const lightboxImg = $("lightbox-img");
  const BLANK_IMG = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  let lightboxIndex = 0;

  function visibleGalleryButtons() {
    return Array.from(document.querySelectorAll("#gallery-grid .gallery-item:not([hidden]) .gallery-open"));
  }

  function showLightbox(index) {
    const buttons = visibleGalleryButtons();
    if (!buttons.length) return;
    lightboxIndex = (index + buttons.length) % buttons.length;
    const btn = buttons[lightboxIndex];
    const thumb = btn.querySelector("img");

    lightboxImg.src = btn.dataset.full;
    lightboxImg.width = Number(btn.dataset.w) || 1600;
    lightboxImg.height = Number(btn.dataset.h) || 900;
    lightboxImg.alt = thumb ? thumb.alt : "";
    $("lightbox-text").textContent = btn.dataset.caption || "";
    $("lightbox-count").textContent = num(lightboxIndex + 1) + " از " + num(buttons.length);
  }

  function openLightbox(btn) {
    const index = visibleGalleryButtons().indexOf(btn);
    showLightbox(index < 0 ? 0 : index);
    if (typeof lightbox.showModal === "function") {
      if (!lightbox.open) lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
    $("lightbox-close").focus();
  }

  function initGallery() {
    const grid = $("gallery-grid");
    const filters = document.querySelectorAll(".filter[data-filter]");

    filters.forEach((button) => {
      button.addEventListener("click", () => {
        const wanted = button.dataset.filter;
        filters.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
        grid.toggleAttribute("data-filtered", wanted !== "all");
        grid.querySelectorAll(".gallery-item").forEach((item) => {
          const tags = (item.dataset.tags || "").split(/\s+/);
          item.hidden = wanted !== "all" && !tags.includes(wanted);
        });
      });
    });

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".gallery-open");
      if (btn) openLightbox(btn);
    });

    $("lightbox-prev").addEventListener("click", () => showLightbox(lightboxIndex - 1));
    $("lightbox-next").addEventListener("click", () => showLightbox(lightboxIndex + 1));
    $("lightbox-close").addEventListener("click", () => lightbox.close());

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });

    /* The page is right-to-left: "previous" sits on the right, so ArrowRight goes back. */
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        showLightbox(lightboxIndex - 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        showLightbox(lightboxIndex + 1);
      }
    });

    lightbox.addEventListener("close", () => {
      const buttons = visibleGalleryButtons();
      const opener = buttons[lightboxIndex];
      if (opener) opener.focus();
      lightboxImg.src = BLANK_IMG;
      lightboxImg.alt = "";
    });
  }

  /* ---------- Map: list rows light up their pin ---------- */

  function initMap() {
    document.querySelectorAll(".around-list li[data-pin]").forEach((row) => {
      const pin = document.querySelector('.map-pin[data-pin="' + row.dataset.pin + '"]');
      if (!pin) return;
      const on = () => pin.classList.add("is-active");
      const off = () => pin.classList.remove("is-active");
      row.addEventListener("mouseenter", on);
      row.addEventListener("mouseleave", off);
    });
  }

  /* ---------- Start ---------- */

/* ---------- Look 1: a real desert night, from sunset to dawn ---------- */

  function night() {
    const canvas = $("night"), hero = document.querySelector(".hero"), slider = $("clock"), label = $("clock-now");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    const say = () => {
      const h = +slider.value / 100, minutes = Math.round((18.5 + h * 11) * 4) * 15 % 1440;
      label.textContent = "ساعت " + num(Math.floor(minutes / 60)) + ":" + num(minutes % 60).padStart(2, num(0));
      hero.style.setProperty("--dark", Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, h * 1.04))) * 1.5).toFixed(3));
    };
    say();
    if (!gl) { slider.addEventListener("input", say); return; }
    const FRAG = `precision highp float;uniform vec2 size,look;uniform float t,h;
      float R(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
      float F(vec2 p){return N(p)*.5+N(p*2.1+3.)*.26+N(p*4.3+7.)*.14+N(p*8.7)*.1;}
      vec3 stars(vec2 p,float k,float cut){vec2 g=floor(p*k),f=fract(p*k)-.5;float r=R(g);vec2 o=vec2(R(g+4.),R(g+9.))-.5;float d=length(f-o*.7);
        float b=step(cut,r)*smoothstep(.13,.0,d)*(.6+.4*sin(t*(1.+r*3.)+r*60.));return b*mix(vec3(.7,.82,1.),vec3(1.,.86,.68),R(g+2.));}
      float dune(float x,float a,float b,float c){return a+b*sin(x*1.3+c)+b*.55*sin(x*2.9+c*2.3)+b*.12*sin(x*8.+c);}
      void main(){vec2 u=gl_FragCoord.xy/size;vec2 p=vec2((u.x-.5)*size.x/size.y,u.y);
        float dusk=1.-smoothstep(0.,.3,h),dawn=smoothstep(.76,1.,h),night=(1.-dusk)*(1.-dawn);
        vec3 top=mix(vec3(.02,.03,.1),vec3(.13,.13,.34),dusk);top=mix(top,vec3(.2,.32,.56),dawn);
        vec3 mid=mix(vec3(.05,.08,.2),vec3(.72,.3,.36),dusk);mid=mix(mid,vec3(.68,.58,.68),dawn);
        vec3 low=mix(vec3(.12,.16,.31),vec3(1.,.6,.28),dusk);low=mix(low,vec3(1.,.8,.6),dawn);
        vec3 c=mix(low,mid,smoothstep(.2,.5,u.y));c=mix(c,top,smoothstep(.42,.98,u.y));
        vec2 q=p+look*.02;float a=-.75+t*.004;vec2 s=mat2(cos(a),-sin(a),sin(a),cos(a))*(q-vec2(.1,.3));
        float band=exp(-s.y*s.y*13.)*(.35+.95*F(s*vec2(2.6,5.)+5.));float dust=smoothstep(.42,.75,F(s*vec2(4.,9.)+11.))*exp(-s.y*s.y*70.);
        c+=night*band*mix(vec3(.2,.24,.5),vec3(.62,.42,.5),F(s*3.))*.85*(1.-dust*.85);
        c+=night*(stars(s,34.,.86)+stars(s+3.,70.,.8)*.6+stars(s+7.,130.,.76)*(.3+band));
        float w=fract(t*.085),k=floor(t*.085);vec2 m=vec2(mix(-.7,.6,R(vec2(k,1.))),.95)+vec2(-.8,-.4)*w*6.;vec2 e=p-m;vec2 v=normalize(vec2(-.8,-.4));float l=dot(e,-v),x=length(e+v*l);
        if(w<.2)c+=night*smoothstep(.0035,.0,x)*step(0.,l)*smoothstep(.34,0.,l)*1.6;
        float sun=length(p-vec2(.38+look.x*.01,.25-h*.9));c+=dusk*(vec3(1.,.5,.2)*.24/(sun*3.+.18)+vec3(1.,.86,.6)*smoothstep(.062,.055,sun));
        for(int i=0;i<4;i++){float f=float(i),px=p.x*(1.1+f*.2)+look.x*(.01+f*.014);float y=dune(px+f*2.7,.325-f*.075,.028+f*.008,f*1.9+.4);
          if(u.y<y){float sl=dune(px+.02+f*2.7,.325-f*.075,.028+f*.008,f*1.9+.4)-y;float lit=clamp(.45+sl*42.,0.,1.);
            vec3 sand=mix(vec3(.09,.1,.2),vec3(.72,.35,.23),dusk);sand=mix(sand,vec3(.62,.44,.4),dawn);
            c=mix(low*.55+sand*.3,sand,.45+f*.18)*(.42+.62*lit)*(1.-f*.12);c+=night*vec3(.1,.13,.25)*lit*.35;c+=(F(vec2(p.x*60.+f*9.,(y-u.y)*260.))-.5)*.035;}}
        gl_FragColor=vec4(c+(R(gl_FragCoord.xy+fract(t))-.5)*.018,1.);}`;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = (n) => gl.getUniformLocation(program, n), U = { size: at("size"), look: at("look"), t: at("t"), h: at("h") };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hour = still ? 0.46 : 0.02, target = 0.46, x = 0, y = 0, toX = 0, toY = 0, on = true, asked = false, scale = Math.min(1, 1500 / innerWidth), frames = 0, spent = 0, before = 0;
    const draw = (now) => { gl.uniform1f(U.t, now / 1000 + 20); gl.uniform1f(U.h, hour); gl.uniform2f(U.look, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => { canvas.width = Math.round(canvas.clientWidth * scale); canvas.height = Math.round(canvas.clientHeight * scale); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.size, canvas.width, canvas.height); draw(performance.now()); };
    const step = (now) => {
      asked = false;
      if (!on || document.hidden) { before = 0; return; }
      if (before) { spent += now - before; frames++; }
      before = now;
      if (frames === 40) { if (spent / frames > 30 && scale > 0.3) { scale *= 0.65; fit(); } frames = spent = 0; }
      hour += (target - hour) * 0.022; x += (toX - x) * 0.04; y += (toY - y) * 0.04;
      draw(now); again();
    };
    const again = () => { if (!asked && !still) { asked = true; requestAnimationFrame(step); } };
    slider.addEventListener("input", () => { target = +slider.value / 100; say(); if (still) { hour = target; draw(0); } });
    new ResizeObserver(fit).observe(canvas);
    hero.addEventListener("pointermove", (e) => { toX = e.clientX / innerWidth * 2 - 1; toY = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) again(); }).observe(hero);
    document.addEventListener("visibilitychange", again);
    again();
  }

  /* ---------- Look 2: five doors with coloured glass, a room behind each ---------- */

  function doors() {
    const box = $("doors"), wood = "#5b2413";
    const GLASS = [["#e4322b", "#ffc02e", "#fff3d6"], ["#1c57c9", "#21b5b0", "#ffc02e"], ["#0c8f6a", "#ffc02e", "#e4322b"], ["#e4322b", "#1c57c9", "#ffc02e"], ["#7b2fbf", "#ff7a45", "#21b5b0"]];
    const leaf = (tones, k) => {
      let glass = "";
      for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) {
        const x = 12.5 + c * 25, y = 14 + r * 25, tone = tones[(r + c + k) % 3], other = tones[(r * 2 + c + 1) % 3];
        glass += `<path d="M${x} ${y - 12.5}L${x + 12.5} ${y}L${x} ${y + 12.5}L${x - 12.5} ${y}Z" fill="${tone}"/><path d="M${x + 12.5} ${y}L${x + 25} ${y + 12.5}L${x + 12.5} ${y + 25}L${x} ${y + 12.5}Z" fill="${other}"/>`;
      }
      return `<svg viewBox="0 0 100 330" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="330" fill="${wood}"/><svg x="8" y="8" width="84" height="222" viewBox="0 0 100 226" preserveAspectRatio="none"><rect width="100" height="226" fill="${tones[1]}"/><g stroke="${wood}" stroke-width="2.6">${glass}</g></svg><rect x="12" y="242" width="76" height="76" fill="none" stroke="#8a4424" stroke-width="5"/><path d="M50 250L80 280L50 310L20 280Z" fill="#8a4424"/></svg>`;
    };
    const all = ROOMS.map((room, i) => {
      const item = el("div", "door"), open = el("button", "door-way");
      open.type = "button"; open.setAttribute("aria-label", "باز کردن در " + room.name);
      const photo = roomImage(room, "door-photo"); photo.loading = "eager";
      const right = el("span", "leaf leaf-r"), left = el("span", "leaf leaf-l");
      right.innerHTML = leaf(GLASS[i], 0); left.innerHTML = leaf(GLASS[i], 1);
      open.append(photo, right, left);
      const more = el("button", "door-more", "دیدن اتاق");
      more.type = "button"; more.addEventListener("click", () => openRoomDialog(room.id));
      item.append(open, el("strong", "door-name", room.name), el("span", "door-price num", "شبی " + toman(room.price)), more);
      open.addEventListener("click", () => { clearInterval(tour); if (item.classList.contains("is-open")) openRoomDialog(room.id); else show(i); });
      open.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { clearInterval(tour); show(i); } });
      box.append(item);
      return item;
    });
    let now = -1;
    const show = (i) => { now = i; all.forEach((d, k) => d.classList.toggle("is-open", k === i)); };
    const tour = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) show((now + 1) % all.length); }, 3200);
    setTimeout(() => show(0), 700);
  }

  /* ---------- Look 3: the arch grows until the desert fills the screen ---------- */

  function arch() {
    const hero = document.querySelector(".hero");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hero.classList.add("grows");
    let asked = false;
    const set = () => { asked = false; hero.style.setProperty("--p", Math.min(1, Math.max(0, (scrollY - hero.offsetTop) / (hero.offsetHeight - innerHeight + 60))).toFixed(4)); };
    addEventListener("scroll", () => { if (!asked) { asked = true; requestAnimationFrame(set); } }, { passive: true });
    set();
  }

  function init() {
    initSky();
    initNavEscape();
    initStayBar();
    initRoomDialog();
    initGuestForm();
    initGallery();
    initMap();
    refresh();
    ({ 1: night, 2: doors, 3: arch })[document.documentElement.dataset.look || 1]();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
