/* ترنج: menu tabs, live open status, reservation form. No network calls. */
(function () {
  "use strict";

  const TIMEZONE = "Asia/Tehran";
  const MAX_GUESTS = 12;
  const MIN_GUESTS = 1;
  const LAST_SEATING_BEFORE_CLOSE = 60; // minutes
  const SLOT_LEAD_TIME = 30; // minutes from now, for same-day bookings

  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  /* ---------- Content ---------- */

  const IMG = "../../demos/photo/";
  const MENU = [
    {
      id: "starters",
      title: "پیش‌غذا",
      featured: {
        name: "سینی انار و گردو",
        desc: "دانه‌ی انار ساوه، گردوی تازه‌ی تویسرکان، گلپر و نمک دریا؛ پیش‌درآمد سفره برای دو نفر.",
        price: 265000,
        img: "restaurant-pomegranate.webp", pos: "45% 50%", zoom: 1,
        tags: ["veg"]
      },
      dishes: [
        { name: "کشک بادمجان", desc: "بادمجان کبابی، کشک محلی، پیازداغ، نعناداغ و گردو.", price: 285000, tags: ["veg"] },
        { name: "ماست موسیر با انار", desc: "ماست آبکشی‌شده، موسیر ترشی‌شده، دانه‌ی انار و نان تافتون.", price: 185000, tags: ["veg"] },
        { name: "میرزاقاسمی", desc: "بادمجان دودی، گوجه، سیر و تخم‌مرغ محلی؛ سرو با نان سنگک.", price: 245000, tags: ["veg", "smoke"] },
        { name: "سالاد شیرازی خرد", desc: "خیار و گوجه‌ی ریز، پیاز سفید، آب‌غوره و نعنای خشک.", price: 165000, tags: ["veg"] },
        { name: "زیتون پرورده‌ی رودبار", desc: "زیتون سبز، رب انار، گردوی ساییده و گلپر.", price: 210000, tags: ["veg"] },
        { name: "حلیم بادمجان", desc: "بادمجان و گوشت ریش‌ریش، کشک و نعناداغ؛ گرم و غلیظ.", price: 295000 },
        { name: "کوکوی سبزی", desc: "سبزی تازه‌ی معطر، زرشک و گردو؛ کنار ماست و سبزی خوردن.", price: 225000, tags: ["veg"] }
      ]
    },
    {
      id: "mains",
      title: "خوراک اصلی",
      featured: {
        name: "چلوکباب ترنج",
        desc: "یک سیخ کوبیده و یک سیخ برگ روی زغال بلوط، پلوی زعفرانی با زرشک، گوجه‌ی کبابی و ریحان تازه.",
        price: 920000,
        img: "restaurant-kebab.webp", pos: "55% 55%", zoom: 1,
        tags: ["chef"]
      },
      dishes: [
        { name: "ماهیچه‌ی بره با زرشک‌پلو", desc: "شش ساعت در دیگ دم‌کشیده، با ته‌دیگ زعفرانی و پسته.", price: 890000, tags: ["chef"] },
        { name: "کوبیده‌ی گوسفندی", desc: "دو سیخ روی زغال بلوط، برنج زعفرانی، گوجه‌ی کبابی و پیاز سماق‌زده.", price: 485000, tags: ["smoke"] },
        { name: "جوجه‌کباب ترش", desc: "ران مرغ خوابانده در رب انار، گردو و گلپر به سبک گیلان.", price: 445000, tags: ["hot"] },
        { name: "فسنجان گیلانی", desc: "مرغ در سس گردوی تفت‌داده و رب انار، کنار برنج کته.", price: 520000 },
        { name: "شیرین‌پلوی ترنج", desc: "برنج زعفرانی، خلال پرتقال، زرشک، پسته و بادام.", price: 380000 },
        { name: "ته‌چین مرغ", desc: "مرغ زعفرانی، ماست و برنج، پخته در فر هیزمی تا طلایی.", price: 460000 },
        { name: "قلیه‌ماهی بوشهری", desc: "ماهی شیر، تمر هندی، گشنیز و فلفل تازه؛ با کته.", price: 610000, tags: ["hot"] },
        { name: "خورش بادمجان و غوره", desc: "بادمجان سرخ‌شده، غوره و گوجه، بدون گوشت؛ با پلوی کته.", price: 395000, tags: ["veg"] }
      ]
    },
    {
      id: "desserts",
      title: "دسر",
      featured: {
        name: "انار دون‌شده با گلاب",
        desc: "انار ترش و شیرین، چند قطره گلاب قمصر، گلپر و پودر پسته؛ سبک و خنک، بعد از کباب.",
        price: 155000,
        img: "restaurant-dessert.webp", pos: "55% 50%", zoom: 1,
        tags: ["veg"]
      },
      dishes: [
        { name: "فالوده‌ی شیرازی", desc: "رشته‌های نازک فالوده، یخ‌خرد، شربت گل‌سرخ و لیموی تازه.", price: 175000, tags: ["veg"] },
        { name: "بستنی زعفرانی", desc: "با شیر محلی و زعفران قائنات، سرو با خامه و پسته.", price: 195000, tags: ["veg"] },
        { name: "حلوای هویج و هل", desc: "گرم سرو می‌شود، با گلاب و تکه‌های بادام.", price: 165000, tags: ["veg"] },
        { name: "شله‌زرد", desc: "برنج، زعفران و گلاب؛ با دارچین و خلال بادام.", price: 145000, tags: ["veg"] },
        { name: "باقلوای یزدی", desc: "لایه‌های نازک، مغز پسته و بادام، شربت هل.", price: 185000, tags: ["veg"] },
        { name: "فرنی گلاب", desc: "آرد برنج و شیر، با شربت گل‌سرخ و پودر پسته.", price: 135000, tags: ["veg"] }
      ]
    },
    {
      id: "drinks",
      title: "نوشیدنی",
      featured: {
        name: "چای ذغالی ترنج",
        desc: "چای لاهیجان دم‌کشیده در سماور مسی کنار زغال، با نبات زعفرانی و یک تکه‌ی گز.",
        price: 85000,
        img: "restaurant-tea.webp", pos: "55% 60%", zoom: 1,
        tags: []
      },
      dishes: [
        { name: "دوغ محلی", desc: "با نعنای تازه و گل‌محمدی؛ بدون گاز.", price: 75000 },
        { name: "شربت سکنجبین", desc: "سرکه، عسل و نعنا، سرد و با یخ.", price: 95000 },
        { name: "شربت بهارنارنج", desc: "عرق بهارنارنج، لیموی تازه و دانه‌ی ریحان.", price: 105000 },
        { name: "دمنوش گل‌گاوزبان", desc: "با لیمو عمانی و نبات؛ گرم و آرام‌بخش.", price: 90000 },
        { name: "قهوه‌ی ترک", desc: "با هل، همراه یک تکه راحت‌الحلقوم.", price: 110000 },
        { name: "آب انار تازه", desc: "فشرده‌شده هنگام سفارش، با کمی گلپر به انتخاب شما.", price: 140000 }
      ]
    }
  ];

  const TAGS = {
    veg: { label: "گیاهی", icon: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>' },
    hot: { label: "تند", icon: '<path d="M12 21c-4 0-6-3-6-6 0-4 4-6 4-10 3 2 4 4 4 6 1-1 1.5-2 1.5-3 2 2 2.5 4 2.5 7 0 3-2 6-6 6Z"/>' },
    smoke: { label: "روی زغال", icon: '<path d="M7 20h10M8 16h8l1-4H7Z"/><path d="M10 9c0-2 2-2 2-4M14 9c0-2 2-2 2-4"/>' },
    chef: { label: "پیشنهاد سرآشپز", icon: '<path d="m12 4 2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8 7.4 18.3l.9-5.2-3.8-3.6 5.2-.7Z"/>' }
  };

  // Week starts on Saturday. Times are minutes from midnight; 1440 means midnight.
  const HOURS = [
    { day: "شنبه", shifts: [[720, 960], [1110, 1380]] },
    { day: "یکشنبه", shifts: [[720, 960], [1110, 1380]] },
    { day: "دوشنبه", shifts: [[720, 960], [1110, 1380]] },
    { day: "سه‌شنبه", shifts: [[720, 960], [1110, 1380]] },
    { day: "چهارشنبه", shifts: [[720, 960], [1110, 1380]] },
    { day: "پنجشنبه", shifts: [[720, 960], [1110, 1440]] },
    { day: "جمعه", shifts: [[750, 1440]] }
  ];

  const SLOT_GROUPS = [
    { name: "ناهار", times: ["12:30", "13:30", "14:30"] },
    { name: "شام", times: ["19:00", "20:00", "21:00", "22:00"] }
  ];

  const WEEKDAY_INDEX = { Sat: 0, Sun: 1, Mon: 2, Tue: 3, Wed: 4, Thu: 5, Fri: 6 };

  /* ---------- Helpers ---------- */

  function toFaDigits(text) {
    return String(text).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function toLatinDigits(text) {
    return String(text)
      .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
      .replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d));
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function formatMinutes(total) {
    return toFaDigits(pad(Math.floor(total / 60)) + ":" + pad(total % 60));
  }

  function timeToMinutes(value) {
    const [h, m] = value.split(":").map(Number);
    return h * 60 + m;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Current wall-clock time in Tehran, independent of the visitor's time zone.
  function getTehranNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    return {
      dateKey: get("year") + "-" + get("month") + "-" + get("day"),
      weekday: WEEKDAY_INDEX[get("weekday")],
      minutes: Number(get("hour")) * 60 + Number(get("minute"))
    };
  }

  // "2026-11-22" -> Date at UTC midnight, so no time zone can shift the day.
  function parseDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }

  function formatDateKey(date) {
    return date.toISOString().slice(0, 10);
  }

  function addDays(key, days) {
    const date = parseDateKey(key);
    date.setUTCDate(date.getUTCDate() + days);
    return formatDateKey(date);
  }

  // Saturday-first weekday index for a date key.
  function weekdayOfKey(key) {
    return (parseDateKey(key).getUTCDay() + 1) % 7;
  }

  /* ---------- Menu tabs ---------- */

  function renderTags(tags) {
    const wrap = el("span", "tags");
    (tags || []).forEach((key) => {
      const tag = TAGS[key];
      if (!tag) return;
      const chip = el("span", "tag tag--" + key);
      chip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + tag.icon + "</svg>";
      chip.append(document.createTextNode(tag.label));
      wrap.append(chip);
    });
    return wrap;
  }

  function renderDish(dish) {
    const item = el("li", "dish");
    const head = el("div", "dish__head");
    head.append(el("h3", "dish__name", dish.name));
    const leader = el("span", "dish__leader");
    leader.setAttribute("aria-hidden", "true");
    head.append(leader, el("span", "dish__price num", window.fa.toman(dish.price)));
    item.append(head, el("p", "dish__desc", dish.desc));
    if (dish.tags && dish.tags.length) item.append(renderTags(dish.tags));
    return item;
  }

  function renderFeatured(dish) {
    const card = el("article", "feature");
    const media = el("div", "feature__media"); media.dataset.mirror = "";
    media.style.setProperty("--img", 'url("' + IMG + dish.img + '")');
    media.style.setProperty("--pos", dish.pos);
    media.style.setProperty("--zoom", dish.zoom);
    media.setAttribute("role", "img");
    media.setAttribute("aria-label", "عکس " + dish.name);
    const body = el("div", "feature__body");
    body.append(el("p", "feature__kicker", "انتخاب ویژه‌ی این بخش"));
    body.append(el("h3", "feature__name", dish.name));
    body.append(el("p", "feature__desc", dish.desc));
    const foot = el("div", "feature__foot");
    foot.append(el("span", "feature__price num", window.fa.toman(dish.price)));
    foot.append(renderTags(dish.tags));
    body.append(foot);
    card.append(media, body);
    return card;
  }

  function renderMenu(tablist, panels) {
    const skeleton = panels.querySelector("[data-skeleton]");
    if (skeleton) skeleton.remove();
    MENU.forEach((category, index) => {
      const selected = index === 0;

      const tab = el("button", "tabs__tab", category.title);
      tab.type = "button";
      tab.id = "tab-" + category.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "panel-" + category.id);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tablist.append(tab);

      const panel = el("div", "tabs__panel");
      panel.id = "panel-" + category.id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = !selected;
      if (category.featured) panel.append(renderFeatured(category.featured));
      const list = el("ul", "dishes");
      category.dishes.forEach((dish) => list.append(renderDish(dish)));
      panel.append(list);
      panels.append(panel);
    });
  }

  function initTabs() {
    const tablist = document.querySelector("[data-tablist]");
    const panels = document.querySelector("[data-panels]");
    if (!tablist || !panels) return;
    renderMenu(tablist, panels);

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function select(tab) {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute("aria-selected", String(active));
        t.tabIndex = active ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
      });
      tab.focus();
    }

    tablist.addEventListener("click", (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) select(tab);
    });

    tablist.addEventListener("keydown", (event) => {
      const current = tabs.indexOf(document.activeElement);
      if (current === -1) return;
      // In RTL the visual "next" tab is to the left.
      const rtl = getComputedStyle(tablist).direction === "rtl";
      const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
      const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
      let target = null;
      if (event.key === nextKey) target = tabs[(current + 1) % tabs.length];
      else if (event.key === prevKey) target = tabs[(current - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") target = tabs[0];
      else if (event.key === "End") target = tabs[tabs.length - 1];
      if (!target) return;
      event.preventDefault();
      select(target);
    });
  }

  /* ---------- Opening hours and live status ---------- */

  function renderHours() {
    const body = document.querySelector("[data-hours]");
    if (!body) return;
    HOURS.forEach((entry, index) => {
      const row = el("tr");
      row.dataset.day = String(index);
      row.append(el("th", "", entry.day));
      row.lastChild.scope = "row";
      const cell = el("td", "num");
      entry.shifts.forEach(([open, close]) => {
        cell.append(el("span", "shift", `${formatMinutes(open)} تا ${formatMinutes(close)}`));
      });
      row.append(cell);
      body.append(row);
    });
  }

  function markToday(weekday) {
    document.querySelectorAll("[data-hours] tr").forEach((row) => {
      const isToday = Number(row.dataset.day) === weekday;
      row.classList.toggle("hours__row--today", isToday);
      const badge = row.querySelector(".hours__today");
      if (isToday && !badge) {
        const mark = el("span", "hours__today", "امروز");
        row.firstChild.append(" ", mark);
      } else if (!isToday && badge) {
        badge.remove();
      }
    });
  }

  function describeStatus(now) {
    const today = HOURS[now.weekday].shifts;
    const openShift = today.find(([open, close]) => now.minutes >= open && now.minutes < close);
    if (openShift) {
      return { state: "open", label: "اکنون باز است", detail: `تا ساعت ${formatMinutes(openShift[1])}` };
    }

    const laterToday = today.find(([open]) => open > now.minutes);
    if (laterToday) {
      return { state: "closed", label: "اکنون بسته است", detail: `امروز ساعت ${formatMinutes(laterToday[0])} باز می‌شود` };
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const next = HOURS[(now.weekday + offset) % 7];
      const when = offset === 1 ? "فردا" : next.day;
      return { state: "closed", label: "اکنون بسته است", detail: `${when} ساعت ${formatMinutes(next.shifts[0][0])} باز می‌شود` };
    }
    return { state: "closed", label: "اکنون بسته است", detail: "" };
  }

  function updateStatus() {
    const now = getTehranNow();
    const status = describeStatus(now);
    document.querySelectorAll("[data-status]").forEach((node) => {
      node.dataset.state = status.state;
      node.querySelector("[data-status-label]").textContent = status.label;
      node.querySelector("[data-status-detail]").textContent = status.detail;
    });
    markToday(now.weekday);
  }

  function initHours() {
    renderHours();
    updateStatus();
    setInterval(updateStatus, 30000);
  }

  /* ---------- Reservation ---------- */

  const DAY_STRIP_LENGTH = 10;

  function jalaliParts(key) {
    const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
      month: "long"
    }).formatToParts(parseDateKey(key));
    const get = (type) => (parts.find((p) => p.type === type) || {}).value || "";
    return { weekday: get("weekday"), day: get("day"), month: get("month") };
  }

  function formatLongDate(key) {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long"
    }).format(parseDateKey(key));
  }

  function initBooking() {
    const form = document.getElementById("booking-form");
    if (!form) return;

    const nameInput = form.elements.name;
    const phoneInput = form.elements.phone;
    const guestsOutput = form.querySelector("[data-guests]");
    const stepButtons = form.querySelectorAll("[data-step]");
    const slotsHost = form.querySelector("[data-slots]");
    const daysHost = form.querySelector("[data-days]");
    const dateHint = form.querySelector("[data-date-hint]");
    const liveSummary = form.querySelector("[data-live-summary]");
    const done = document.querySelector("[data-done]");
    let guests = 2;

    function selectedDate() {
      const input = form.querySelector('input[name="date"]:checked');
      return input ? input.value : "";
    }

    function selectedTime() {
      const input = form.querySelector('input[name="time"]:checked');
      return input ? input.value : "";
    }

    /* Guests stepper */

    function renderGuests() {
      guestsOutput.textContent = toFaDigits(guests) + " نفر";
      stepButtons.forEach((btn) => {
        const step = Number(btn.dataset.step);
        const blocked = (step < 0 && guests <= MIN_GUESTS) || (step > 0 && guests >= MAX_GUESTS);
        btn.setAttribute("aria-disabled", String(blocked));
      });
      updateLiveSummary();
    }

    stepButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("aria-disabled") === "true") return;
        guests += Number(btn.dataset.step);
        renderGuests();
      });
    });

    /* Day strip: the next ten days as Jalali cards */

    function isSlotAvailable(time, dateKey, now) {
      const start = timeToMinutes(time);
      const shifts = HOURS[weekdayOfKey(dateKey)].shifts;
      const insideShift = shifts.some(
        ([open, close]) => start >= open && start <= close - LAST_SEATING_BEFORE_CLOSE
      );
      if (!insideShift) return false;
      return dateKey !== now.dateKey || start >= now.minutes + SLOT_LEAD_TIME;
    }

    function dayHasSlot(key, now) {
      return SLOT_GROUPS.some((group) => group.times.some((t) => isSlotAvailable(t, key, now)));
    }

    function renderDays() {
      const now = getTehranNow();
      daysHost.textContent = "";
      let firstOpen = "";
      for (let i = 0; i < DAY_STRIP_LENGTH; i += 1) {
        const key = addDays(now.dateKey, i);
        const parts = jalaliParts(key);
        const open = dayHasSlot(key, now);
        if (open && !firstOpen) firstOpen = key;

        const label = el("label", "day");
        const input = el("input", "day__input");
        input.type = "radio";
        input.name = "date";
        input.value = key;
        input.disabled = !open;
        input.setAttribute("aria-label", (i === 0 ? "امروز، " : i === 1 ? "فردا، " : "") + formatLongDate(key) + (open ? "" : "، تکمیل"));
        const card = el("span", "day__card");
        card.setAttribute("aria-hidden", "true");
        card.append(
          el("span", "day__weekday", i === 0 ? "امروز" : i === 1 ? "فردا" : parts.weekday),
          el("span", "day__num num", parts.day),
          el("span", "day__month", open ? parts.month : "تکمیل")
        );
        label.append(input, card);
        daysHost.append(label);
      }
      const first = daysHost.querySelector('input[value="' + firstOpen + '"]');
      if (first) first.checked = true;
    }

    /* Time slots */

    function renderSlots() {
      slotsHost.textContent = "";
      SLOT_GROUPS.forEach((group) => {
        const row = el("div", "slots__row");
        row.dataset.group = group.name;
        row.append(el("span", "slots__name", group.name));
        const list = el("div", "slots__list");
        group.times.forEach((time) => {
          const label = el("label", "slot");
          const input = el("input", "slot__input");
          input.type = "radio";
          input.name = "time";
          input.value = time;
          const text = el("span", "slot__text");
          text.append(el("span", "slot__time num", toFaDigits(time)), el("span", "slot__state", "تمام شد"));
          label.append(input, text);
          list.append(label);
        });
        row.append(list, el("p", "slots__empty", ""));
        slotsHost.append(row);
      });
    }

    function refreshSlots() {
      const now = getTehranNow();
      const dateKey = selectedDate();
      const isToday = dateKey === now.dateKey;
      slotsHost.querySelectorAll(".slots__row").forEach((row) => {
        let openCount = 0;
        row.querySelectorAll(".slot__input").forEach((input) => {
          const available = !!dateKey && isSlotAvailable(input.value, dateKey, now);
          input.disabled = !available;
          input.closest(".slot").classList.toggle("slot--gone", !available);
          if (!available) input.checked = false;
          if (available) openCount += 1;
        });
        row.classList.toggle("slots__row--closed", openCount === 0);
        row.querySelector(".slots__empty").textContent = openCount
          ? ""
          : (isToday ? `${row.dataset.group}ِ امروز تمام شده؛ روز دیگری را امتحان کنید.` : "در این روز سرو نمی‌شود.");
      });
      updateLiveSummary();
    }

    function refreshDateHint() {
      const key = selectedDate();
      dateHint.textContent = key ? formatLongDate(key) : "";
    }

    function updateLiveSummary() {
      const key = selectedDate();
      const time = selectedTime();
      if (!liveSummary) return;
      if (!key) {
        liveSummary.textContent = "";
        return;
      }
      const parts = jalaliParts(key);
      liveSummary.textContent =
        parts.weekday + " " + parts.day + " " + parts.month + "، " + toFaDigits(guests) + " نفر" +
        (time ? `، ساعت ${toFaDigits(time)}` : "؛ ساعت را انتخاب کنید");
    }

    daysHost.addEventListener("change", (event) => {
      // A day picked at the edge slides clear of the fade.
      const card = event.target.closest(".day");
      if (card) card.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      refreshDateHint();
      refreshSlots();
      if (!form.querySelector('[data-error="date"]').hidden) showError("date", validators.date());
    });

    slotsHost.addEventListener("change", updateLiveSummary);

    /* Validation */

    function normalizePhone(value) {
      return toLatinDigits(value).replace(/[\s\-()]/g, "");
    }

    // Show typed Latin digits as Persian digits.
    phoneInput.addEventListener("input", () => {
      const pos = phoneInput.selectionStart;
      const next = toFaDigits(phoneInput.value);
      if (next !== phoneInput.value) {
        phoneInput.value = next;
        phoneInput.setSelectionRange(pos, pos);
      }
    });

    const validators = {
      date() {
        return selectedDate() ? "" : "یک روز را انتخاب کنید.";
      },
      time() {
        return selectedTime() ? "" : "یکی از ساعت‌ها را انتخاب کنید.";
      },
      name() {
        return nameInput.value.trim().length >= 2 ? "" : "نام خود را وارد کنید.";
      },
      phone() {
        const value = normalizePhone(phoneInput.value);
        if (!value) return "شماره‌ی موبایل را وارد کنید.";
        return /^(\+98|0098|98|0)?9\d{9}$/.test(value)
          ? ""
          : "شماره‌ی موبایل معتبر نیست؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹";
      }
    };

    const fields = {
      date: daysHost.closest("fieldset"),
      time: slotsHost.closest("fieldset"),
      name: nameInput,
      phone: phoneInput
    };

    function showError(key, message) {
      const box = form.querySelector('[data-error="' + key + '"]');
      box.textContent = message;
      box.hidden = !message;
      const field = fields[key];
      if (key === "time" || key === "date") {
        field.classList.toggle("is-invalid", !!message);
        return;
      }
      if (message) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }

    function validateAll() {
      let firstInvalid = null;
      Object.keys(validators).forEach((key) => {
        const message = validators[key]();
        showError(key, message);
        if (message && !firstInvalid) {
          if (key === "time") firstInvalid = form.querySelector('input[name="time"]:not(:disabled)');
          else if (key === "date") firstInvalid = form.querySelector('input[name="date"]:not(:disabled)');
          else firstInvalid = fields[key];
        }
      });
      return firstInvalid;
    }

    // Clear an error as soon as the user fixes the field.
    form.addEventListener("input", (event) => {
      const key = event.target.name;
      if (validators[key] && !form.querySelector('[data-error="' + key + '"]').hidden) {
        showError(key, validators[key]());
      }
    });

    /* Submit and success state */

    function fillSummary(data) {
      const summary = done.querySelector("[data-done-summary]");
      summary.textContent = "";
      const rows = [
        ["تاریخ", formatLongDate(data.date)],
        ["ساعت", toFaDigits(data.time)],
        ["تعداد نفرات", toFaDigits(data.guests) + " نفر"],
        ["کد پیگیری", toFaDigits(Math.floor(10000 + Math.random() * 90000))]
      ];
      rows.forEach(([term, value]) => {
        const row = el("div");
        row.append(el("dt", "", term), el("dd", "num", value));
        summary.append(row);
      });
    }

    function showSuccess(data) {
      fillSummary(data);
      done.querySelector("[data-done-text]").textContent =
        `${data.name.trim()} عزیز، این فقط پیش‌نمایش روند رزرو است؛ میزی رزرو نشده و اطلاعاتی ارسال نمی‌شود.`;
      form.hidden = true;
      done.hidden = false;
      done.querySelector("[data-done-title]").focus({ preventScroll: true });
      window.reveal(done);
      window.toast("رزرو نمایشی ثبت شد");
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const firstInvalid = validateAll();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      const submit = form.querySelector(".booking__submit");
      submit.classList.add("is-loading");
      submit.disabled = true;
      setTimeout(() => {
        submit.classList.remove("is-loading");
        submit.disabled = false;
        showSuccess({
          date: selectedDate(),
          time: selectedTime(),
          guests,
          name: nameInput.value
        });
      }, 700);
    });

    function resetAll() {
      guests = 2;
      renderDays();
      renderGuests();
      refreshDateHint();
      refreshSlots();
    }

    done.querySelector("[data-reset]").addEventListener("click", () => {
      form.reset();
      resetAll();
      done.hidden = true;
      form.hidden = false;
      daysHost.scrollLeft = 0;
      const first = form.querySelector('input[name="date"]:checked');
      if (first) first.focus({ preventScroll: true });
      window.reveal(form);
    });

    renderSlots();
    resetAll();
  }

  /* ---------- Mobile nav: Escape closes it (toggle logic lives in base.js) ---------- */

  function initNavEscape() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.hasAttribute("data-open")) {
        toggle.click();
        toggle.focus();
      }
    });
  }

  /* ---------- Look 1: a charcoal fire along the floor of the opening ---------- */

  function initFire() {
    const canvas = document.getElementById("fire"), hero = canvas.parentElement;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const FRAG = `precision highp float;uniform vec2 size,hand;uniform float t,wide;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
      void main(){vec2 q=gl_FragCoord.xy/size.y;float x=q.x/wide;
        float lean=(hand.x-x)*exp(-pow((hand.x-x)*3.,2.))*.35;
        vec2 p=vec2(q.x*2.1+lean*q.y,q.y*1.5-t*.62);
        vec2 w=vec2(fbm(p+vec2(0.,t*.15)),fbm(p*1.1+vec2(5.2,-t*.22)));
        float f=fbm(p*1.35+w*1.7);
        float side=mix(.62,smoothstep(1.02,.12,x)*1.25,step(1.1,wide));
        float tall=(.34+.62*fbm(vec2(q.x*1.35+9.,t*.24)))*side+.2*exp(-pow((hand.x-x)*5.,2.))*hand.y;
        float v=f*1.5-q.y/max(tall,.05)*.92+.12;
        v=max(v,0.);
        vec3 c=vec3(1.45,.42,.09)*pow(v,1.35)+vec3(1.,.72,.28)*pow(v,3.3)*1.9+vec3(1.,.95,.8)*pow(v,7.)*1.4;
        float bed=smoothstep(.09,.0,q.y-.02*n(vec2(q.x*26.,3.)));float coal=n(vec2(q.x*30.,q.y*34.));
        c=mix(c,vec3(.05,.015,.01)+vec3(1.5,.35,.05)*pow(coal,3.)*(1.1+.5*sin(t*1.7+coal*20.)),bed);
        c+=vec3(.32,.07,.02)*exp(-q.y*2.2)*(.7+.25*side);
        for(int i=0;i<16;i++){float k=float(i),s=h(vec2(k,7.)),y=fract(s*7.+t*(.07+.1*s));vec2 e=vec2(fract(s*13.7)*wide+.05*sin(t*1.3+k*2.)+.03*sin(t*3.+k),y*1.05);float d=length(q-e);c+=vec3(1.4,.55,.13)*(.0000085*(1.+s*3.))/(d*d+.0000032)*(1.-y)*smoothstep(0.,.1,y);}
        gl_FragColor=vec4(vec3(.055,.02,.016)+c,1.);}`;
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const at = (name) => gl.getUniformLocation(program, name), size = at("size"), wide = at("wide"), t = at("t"), hand = at("hand");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let on = true, asked = false, x = 0.3, y = 0, toX = 0.3, toY = 0, frames = 0, spent = 0, before = 0, scale = 0.6;
    const draw = (now) => { gl.uniform1f(t, now / 1000 + 20); gl.uniform2f(hand, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => {
      // Fire is soft: a smaller picture, stretched, looks the same and costs far less.
      canvas.width = Math.round(hero.clientWidth * scale); canvas.height = Math.round(hero.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(size, canvas.width, canvas.height); gl.uniform1f(wide, canvas.width / canvas.height);
      draw(performance.now());
    };
    const step = (now) => {
      asked = false;
      if (!on || document.hidden) { before = 0; return; }
      if (before) { spent += now - before; frames++; }
      before = now;
      if (frames === 40) { if (spent / frames > 30 && scale > 0.25) { scale *= 0.65; fit(); } frames = spent = 0; }
      x += (toX - x) * 0.05; y += (toY - y) * 0.05; toY *= 0.985;
      draw(now); again();
    };
    const again = () => { if (!asked) { asked = true; requestAnimationFrame(step); } };
    new ResizeObserver(fit).observe(hero);
    if (still) return;
    hero.addEventListener("pointermove", (e) => { toX = document.documentElement.dir === "ltr" ? 1 - e.clientX / innerWidth : e.clientX / innerWidth; toY = 1; }, { passive: true });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) again(); }).observe(hero);
    document.addEventListener("visibilitychange", again);
  }

  /* ---------- Look 2: a round table that turns; the dish in front tells about itself ---------- */

  const TABLE = [
    ["kebab", "چلوکباب ترنج", "کوبیده و برگ روی زغال، پلوی زعفرانی و گوجه‌ی کبابی.", 920000],
    ["fesenjan", "فسنجان گیلانی", "مرغ در سس گردوی تفت‌داده و رب انار.", 520000],
    ["tahchin", "ته‌چین مرغ", "برنج زعفرانی، ماست و مرغ؛ طلایی و ترد.", 460000],
    ["salad", "سالاد شیرازی خرد", "خیار و گوجه‌ی ریز، پیاز سفید و آب‌غوره.", 165000],
    ["icecream", "بستنی زعفرانی", "شیر محلی، زعفران قائنات، خامه و پسته.", 195000],
    ["doogh", "دوغ محلی", "با نعنای تازه و گل‌محمدی.", 75000],
  ];

  function initTable() {
    const host = document.getElementById("table"), n = TABLE.length;
    const disc = el("div", "table__disc"), card = el("div", "table__card");
    const name = el("strong"), desc = el("p"), price = el("span", "num");
    card.setAttribute("aria-live", "polite"); card.append(name, desc, price);
    const buttons = TABLE.map(([id, title], i) => {
      const b = el("button", "table__dish"); b.type = "button"; b.style.setProperty("--i", i); b.setAttribute("aria-label", title);
      const img = el("img"); img.src = "../../toons/play/restaurant/" + id + ".webp"; img.alt = ""; img.width = 360; img.height = 360;
      b.append(img); b.addEventListener("click", () => { if (!moved) { stop(); turn(i); } }); disc.append(b);
      return b;
    });
    host.append(disc, card);
    let now = 0, angle = 0, from = null, start = 0, moved = false;
    const set = (deg) => { angle = deg; host.style.setProperty("--turn", deg + "deg"); };
    function turn(i) {
      now = ((i % n) + n) % n;
      const goal = -now * (360 / n);
      set(goal + Math.round((angle - goal) / 360) * 360);
      buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === now)));
      const [, title, text, cost] = TABLE[now];
      name.textContent = title; desc.textContent = text; price.textContent = window.fa.toman(cost);
      if (card.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) card.animate([{ transform: "scale(.86)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,1.6,.4,1)" });
    }
    host.addEventListener("pointerdown", (e) => { from = e.clientX; start = angle; moved = false; });
    addEventListener("pointermove", (e) => { if (from === null) return; const d = e.clientX - from; if (Math.abs(d) > 8 && !moved) { moved = true; stop(); host.classList.add("is-held"); } if (moved) set(start - d * 0.3); });
    const drop = () => { if (from === null) return; from = null; host.classList.remove("is-held"); if (moved) turn(Math.round(-angle / (360 / n))); };
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    const timer = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) { card.setAttribute("aria-live", "off"); turn(now + 1); } }, 3800);
    function stop() { clearInterval(timer); card.setAttribute("aria-live", "polite"); }
    turn(0);
  }

  /* ---------- Look 3: the photo of a section follows the mouse over its dishes ---------- */

  function initPeek() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const peek = el("div", "peek"); peek.setAttribute("aria-hidden", "true"); document.body.append(peek);
    let x = 0, y = 0, toX = 0, toY = 0, on = false;
    const spots = ["30% 40%", "62% 30%", "46% 74%", "78% 62%", "18% 80%", "88% 18%"];
    document.querySelectorAll(".tabs__panel").forEach((panel) => {
      const media = panel.querySelector(".feature__media");
      panel.querySelectorAll(".dish").forEach((dish, i) => dish.addEventListener("pointerenter", () => {
        peek.style.backgroundImage = media.style.getPropertyValue("--img"); peek.style.backgroundPosition = spots[i % spots.length];
        if (!on) { on = true; x = toX; y = toY; requestAnimationFrame(follow); }
        peek.classList.add("is-on");
      }));
      panel.querySelector(".dishes").addEventListener("pointerleave", () => { on = false; peek.classList.remove("is-on"); });
    });
    addEventListener("pointermove", (e) => { toX = e.clientX; toY = e.clientY; }, { passive: true });
    function follow() { if (!on) return; x += (toX - x) * 0.14; y += (toY - y) * 0.14; peek.style.transform = `translate(${x}px, ${y}px) rotate(${Math.max(-10, Math.min(10, (toX - x) * 0.08))}deg)`; requestAnimationFrame(follow); }
  }

  /* ---------- Start ---------- */

  const look = document.documentElement.dataset.look;

  initTabs();
  initHours();
  initBooking();
  initNavEscape();
  if (look === "1") initFire();
  if (look === "2") initTable();
  if (look === "3") initPeek();
})();
