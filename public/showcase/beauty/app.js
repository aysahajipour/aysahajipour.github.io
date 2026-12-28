/* Māhbānu: service menu, team, booking flow and gift card builder. No dependencies. */
(function () {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const nf = new Intl.NumberFormat("fa-IR");
  const fa = (n) => nf.format(n);
  const toman = (n) => fa(n) + " تومان";
  const TZ = "Asia/Tehran";

  const CATS = [
    { id: "hair", name: "مو", cap: "کوتاهی، رنگ و ترمیم", note: "برای رنگ، تست حساسیت ۴۸ ساعت قبل رایگان است." },
    { id: "skin", name: "پوست", cap: "پاکسازی، فیشیال، ابرو و مژه", note: "پیش از فیشیال، نوع پوست‌تان را با هم بررسی می‌کنیم." },
    { id: "nails", name: "ناخن", cap: "مانیکور، پدیکور و ژل", note: "ابزار فلزی استریل و سوهان یک‌بار مصرف برای هر مهمان." },
    { id: "spa", name: "اسپا", cap: "ماساژ، سنگ داغ و مراقبت بدن", note: "اتاق اسپا جدا و بی‌صداست؛ روبدوشامبر و دمپایی تازه آماده است." },
  ];

  const SERVICES = [
    { id: "h1", cat: "hair", name: "کوتاهی و حالت‌دهی", desc: "مشاورهٔ فرم صورت، شست‌وشو و سشوار نهایی", min: 45, price: 650000 },
    { id: "h2", cat: "hair", name: "براشینگ و سشوار", desc: "حالت صاف یا موج نرم، ماندگار تا سه روز", min: 40, price: 450000 },
    { id: "h3", cat: "hair", name: "رنگ ریشه", desc: "هم‌رنگ‌سازی ریشه با رنگ قبلی، بدون آمونیاک", min: 90, price: 1400000 },
    { id: "h4", cat: "hair", name: "بالیاژ و لایت", desc: "روشن‌کردن دستی و تونر، همراه ماسک ترمیم", min: 180, price: 4800000 },
    { id: "h5", cat: "hair", name: "کراتین و ترمیم", desc: "صاف‌کردن و تغذیهٔ موی آسیب‌دیده", min: 150, price: 3200000 },
    { id: "s1", cat: "skin", name: "پاکسازی عمیق", desc: "بخور، لایه‌برداری ملایم و ماسک آرام‌بخش", min: 75, price: 1200000 },
    { id: "s2", cat: "skin", name: "فیشیال آبرسان", desc: "سرم هیالورونیک و ماساژ صورت", min: 60, price: 1450000 },
    { id: "s3", cat: "skin", name: "اصلاح و فرم ابرو", desc: "طراحی فرم متناسب با صورت با نخ و موچین", min: 30, price: 350000 },
    { id: "s4", cat: "skin", name: "لیفت و رنگ مژه", desc: "حالت‌دهی طبیعی مژه، ماندگاری شش هفته", min: 60, price: 900000 },
    { id: "n1", cat: "nails", name: "مانیکور کلاسیک", desc: "فرم‌دهی، کوتیکول، ماساژ دست و لاک", min: 45, price: 450000 },
    { id: "n2", cat: "nails", name: "لاک ژل دست", desc: "ژل ماندگار با رنگ‌های نود و گلی", min: 60, price: 650000 },
    { id: "n3", cat: "nails", name: "پدیکور اسپا", desc: "حمام پا با نمک، لایه‌برداری و ماساژ ساق", min: 60, price: 750000 },
    { id: "n4", cat: "nails", name: "ترمیم کاشت", desc: "پرکردن و فرم‌دهی دوبارهٔ کاشت قبلی", min: 90, price: 850000 },
    { id: "p1", cat: "spa", name: "ماساژ آرامش‌بخش", desc: "ماساژ کامل بدن با روغن بادام شیرین", min: 60, price: 1600000 },
    { id: "p2", cat: "spa", name: "ماساژ سنگ داغ", desc: "سنگ‌های بازالت گرم برای عضلات خسته", min: 75, price: 1950000 },
    { id: "p3", cat: "spa", name: "اسکراب و پیچش بدن", desc: "لایه‌برداری با شکر و پیچش گل رس", min: 90, price: 2200000 },
    { id: "p4", cat: "spa", name: "بستهٔ نیم‌روز ماه‌بانو", desc: "ماساژ، فیشیال آبرسان و چای عصرانه در حیاط", min: 180, price: 4200000 },
  ];

  const STAFF = [
    {
      id: "negar", name: "نگار صدری", short: "نگار", role: "رنگ و فرم مو", cats: ["hair"],
      bio: "دوازده سال کار روی رنگ و بالیاژ؛ رنگ را با پوست و فرم صورت هماهنگ می‌کند.",
      tags: ["۱۲ سال سابقه", "دورهٔ رنگ‌شناسی", "بالیاژ دستی"],
      look: { frame: "#e9cfc6", skin: "#f1d3bf", shade: "#dfb79f", hair: "#3b2622", scarf: "#c58e8c", edge: "#b07775", top: "#7d4a52", earring: "#c9a15f" },
    },
    {
      id: "mahsa", name: "مهسا ایزدی", short: "مهسا", role: "پوست، مژه و ابرو", cats: ["skin"],
      bio: "کارشناس مراقبت پوست؛ برای هر فیشیال اول نوع پوست را می‌سنجد و بعد محصول را انتخاب می‌کند.",
      tags: ["۸ سال سابقه", "مدرک مراقبت پوست", "لیفت مژه"],
      look: { frame: "#dfe8e1", skin: "#e8c0a4", shade: "#d3a587", hair: "#1f1615", scarf: "#f3e6d6", edge: "#e3cfb8", top: "#5b7666", earring: "transparent" },
    },
    {
      id: "elahe", name: "الهه کاظمی", short: "الهه", role: "ناخن و دست", cats: ["nails"],
      bio: "دقیق و آرام؛ فرم ناخن را با دست شما می‌سنجد و روی بهداشت ابزار سخت‌گیر است.",
      tags: ["۶ سال سابقه", "مانیکور روسی", "طراحی مینیمال"],
      look: { frame: "#f1e2c4", skin: "#f3dac8", shade: "#e2bfa8", hair: "#6b3f2c", scarf: "#d9b9a9", edge: "#c9a493", top: "#8c4a53", earring: "#b99157" },
    },
    {
      id: "taraneh", name: "ترانه بهاری", short: "ترانه", role: "اسپا، ماساژ و پوست", cats: ["spa", "skin"],
      bio: "ماساژ درمانی و سنگ داغ؛ فشار و روغن را پیش از شروع با شما هماهنگ می‌کند.",
      tags: ["۱۰ سال سابقه", "ماساژ درمانی", "ماساژ بارداری"],
      look: { frame: "#e6c9c0", skin: "#d9ad8f", shade: "#c39374", hair: "#2a1c19", scarf: "#8aa597", edge: "#76917f", top: "#3d5649", earring: "#e0c48e" },
    },
  ];

  const serviceById = (id) => SERVICES.find((s) => s.id === id);
  const staffById = (id) => STAFF.find((s) => s.id === id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  const SVG_NS = "http://www.w3.org/2000/svg";
  function svgUse(id, w, h, viewBox) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    if (viewBox) svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#" + id);
    if (viewBox) { use.setAttribute("width", "100%"); use.setAttribute("height", "100%"); }
    svg.append(use);
    return svg;
  }

  function portrait(member) {
    const svg = svgUse("portrait", 200, 240, "0 0 200 240");
    svg.setAttribute("preserveAspectRatio", "xMidYMax meet");
    const l = member.look;
    svg.style.cssText = `--skin:${l.skin};--skin-shade:${l.shade};--hair:${l.hair};--scarf:${l.scarf};--scarf-edge:${l.edge};--top:${l.top};--earring:${l.earring}`;
    return svg;
  }

  function duration(min) {
    const h = Math.floor(min / 60), m = min % 60;
    if (!h) return fa(m) + " دقیقه";
    if (!m) return fa(h) + " ساعت";
    return fa(h) + " ساعت و " + fa(m) + " دقیقه";
  }

  const timeLabel = (mins) => {
    const h = Math.floor(mins / 60), m = mins % 60;
    return fa(h) + ":" + (m < 10 ? "۰" + fa(m) : fa(m));
  };

  const toLatinDigits = (s) => String(s)
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  /* ---------- State ---------- */

  const state = {
    selected: new Set(),
    staff: "any",
    dayOffset: 0,
    stripPage: 0,
    day: null, // index into days
    time: null, // minutes from midnight
  };

  /* ---------- Service menu ---------- */

  const tabsEl = $("#menu-tabs");
  const panelsEl = $("#menu-panels");
  const capEl = $("#menu-cap");
  const addButtons = new Map();

  function buildMenu() {
    CATS.forEach((cat, i) => {
      const tab = el("button", "menu-tab");
      tab.type = "button";
      tab.id = "tab-" + cat.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "panel-" + cat.id);
      tab.setAttribute("aria-selected", String(i === 0));
      tab.tabIndex = i === 0 ? 0 : -1;
      tab.append(el("span", null, cat.name));
      const count = SERVICES.filter((s) => s.cat === cat.id).length;
      tab.append(el("span", "tab-count num", fa(count) + " خدمت"));
      tab.addEventListener("click", () => selectTab(cat.id));
      tabsEl.append(tab);

      const panel = el("div", "menu-panel");
      panel.id = "panel-" + cat.id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.tabIndex = 0;
      panel.hidden = i !== 0;
      const list = el("ul", "menu-list");
      SERVICES.filter((s) => s.cat === cat.id).forEach((s) => {
        const li = el("li", "menu-item");
        const head = el("div", "mi-head");
        head.append(el("h3", "mi-name", s.name), el("span", "mi-dots"), el("span", "mi-price num", toman(s.price)));
        const desc = el("p", "mi-desc", s.desc);
        const meta = el("span", "mi-meta num");
        meta.append(svgUse("clock", 15, 15), document.createTextNode(duration(s.min)));
        desc.append(meta);
        const add = el("button", "mi-add");
        add.type = "button";
        add.setAttribute("aria-pressed", "false");
        add.dataset.id = s.id;
        add.addEventListener("click", () => {
          toggleService(s.id, !state.selected.has(s.id));
          toast(state.selected.has(s.id) ? `«${s.name}» به نوبت اضافه شد` : `«${s.name}» از نوبت برداشته شد`);
        });
        addButtons.set(s.id, add);
        li.append(head, desc, add);
        list.append(li);
      });
      panel.append(list);
      panel.append(el("p", "menu-foot", cat.note));
      panelsEl.append(panel);
    });

    tabsEl.addEventListener("keydown", (e) => {
      const tabs = $$(".menu-tab", tabsEl);
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let next = null;
      if (e.key === "ArrowLeft") next = (i + 1) % tabs.length; // RTL: left is forward
      if (e.key === "ArrowRight") next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = tabs.length - 1;
      if (next == null) return;
      e.preventDefault();
      tabs[next].focus();
      selectTab(CATS[next].id);
    });

    selectTab("hair");
  }

  function selectTab(id) {
    CATS.forEach((cat) => {
      const on = cat.id === id;
      const tab = $("#tab-" + cat.id);
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      $("#panel-" + cat.id).hidden = !on;
    });
    $$(".menu-figure img").forEach((img) => img.classList.toggle("on", img.dataset.cat === id));
    const cat = CATS.find((c) => c.id === id);
    capEl.replaceChildren(el("strong", null, cat.name), document.createTextNode(cat.cap));
  }

  function syncMenuButtons() {
    addButtons.forEach((btn, id) => {
      const on = state.selected.has(id);
      btn.setAttribute("aria-pressed", String(on));
      btn.replaceChildren();
      if (on) btn.append(svgUse("check", 14, 14));
      btn.append(document.createTextNode(on ? "در نوبت شما" : "افزودن به نوبت"));
      btn.setAttribute("aria-label", (on ? "برداشتن از نوبت: " : "افزودن به نوبت: ") + serviceById(id).name);
    });
  }

  /* ---------- Team ---------- */

  function buildTeam() {
    const grid = $("#team-grid");
    STAFF.forEach((m) => {
      const li = el("li", "member");
      const frame = el("div", "member-frame");
      frame.style.setProperty("--frame", m.look.frame);
      frame.append(portrait(m));
      const body = el("div", "member-body");
      body.append(el("p", "member-role", m.role), el("h3", "member-name", m.name), el("p", "member-bio", m.bio));
      const tags = el("ul", "member-tags num");
      m.tags.forEach((t) => tags.append(el("li", null, t)));
      const btn = el("button", "member-book", "نوبت با " + m.short);
      btn.type = "button";
      btn.addEventListener("click", () => bookWith(m.id));
      body.append(tags, btn);
      li.append(frame, body);
      grid.append(li);
    });
  }

  function bookWith(id) {
    const m = staffById(id);
    const removed = [...state.selected].filter((sid) => !m.cats.includes(serviceById(sid).cat));
    removed.forEach((sid) => state.selected.delete(sid));
    state.staff = id;
    refreshAll();
    if (removed.length) toast(`خدمت‌های خارج از تخصص ${m.short} از نوبت برداشته شد`);
    $("#book").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    $("#book-title").focus({ preventScroll: true });
  }

  /* ---------- Booking: services ---------- */

  function buildPicks() {
    const wrap = $("#pick-groups");
    CATS.forEach((cat) => {
      const group = el("div", "pick-group");
      group.append(el("h3", "pick-group-title", cat.name));
      const list = el("div", "pick-list");
      SERVICES.filter((s) => s.cat === cat.id).forEach((s) => {
        const label = el("label", "pick");
        const input = el("input");
        input.type = "checkbox";
        input.value = s.id;
        input.name = "services";
        input.addEventListener("change", () => toggleService(s.id, input.checked));
        const box = el("span", "check-box");
        box.setAttribute("aria-hidden", "true");
        box.append(svgUse("check", 14, 14));
        label.append(input, box, el("span", "pick-name", s.name), el("span", "pick-meta num", duration(s.min) + " · " + toman(s.price)));
        list.append(label);
      });
      group.append(list);
      wrap.append(group);
    });
  }

  function toggleService(id, on) {
    if (on) state.selected.add(id); else state.selected.delete(id);
    $("#services-error").textContent = "";
    refreshAll();
  }

  const selectedServices = () => SERVICES.filter((s) => state.selected.has(s.id));
  const selectedCats = () => [...new Set(selectedServices().map((s) => s.cat))];
  const totalMinutes = () => selectedServices().reduce((a, s) => a + s.min, 0) + ($("#c-first").checked && state.selected.size ? 10 : 0);
  const totalPrice = () => selectedServices().reduce((a, s) => a + s.price, 0);

  /* ---------- Booking: staff ---------- */

  const eligible = (m) => selectedCats().every((c) => m.cats.includes(c));

  function buildStaffPicks() {
    const wrap = $("#staff-picks");
    const make = (id, name, sub, avatar) => {
      const label = el("label", "staff-opt");
      const input = el("input");
      input.type = "radio";
      input.name = "staff";
      input.value = id;
      input.addEventListener("change", () => {
        state.staff = id;
        state.time = null;
        refreshAll();
      });
      const text = el("span", "staff-text");
      text.append(el("strong", null, name), el("span", "staff-sub", sub));
      label.append(input, avatar, text);
      wrap.append(label);
    };
    const any = el("span", "staff-avatar any");
    any.setAttribute("aria-hidden", "true");
    any.append(svgUse("mark", 22, 22));
    make("any", "فرقی نمی‌کند", "اولین متخصص آزاد", any);
    STAFF.forEach((m) => {
      const av = el("span", "staff-avatar");
      av.setAttribute("aria-hidden", "true");
      av.style.setProperty("--frame", m.look.frame);
      av.append(portrait(m));
      make(m.id, m.name, m.role, av);
    });
  }

  function syncStaff() {
    const note = $("#staff-note");
    let msg = "";
    $$("#staff-picks input").forEach((input) => {
      const m = staffById(input.value);
      const ok = !m || eligible(m);
      input.disabled = !ok;
      const sub = input.parentElement.querySelector(".staff-sub");
      if (m) sub.textContent = ok ? m.role : "خارج از تخصص";
    });
    if (state.staff !== "any" && !eligible(staffById(state.staff))) {
      msg = `${staffById(state.staff).short} همهٔ خدمت‌های انتخابی را انجام نمی‌دهد؛ «فرقی نمی‌کند» انتخاب شد.`;
      state.staff = "any";
      state.time = null;
    } else if (selectedCats().length > 1 && state.staff === "any") {
      msg = "خدمت‌ها از چند بخش‌اند؛ پشت سر هم و هر کدام با متخصص همان بخش انجام می‌شوند.";
    }
    note.textContent = msg;
    $$("#staff-picks input").forEach((input) => { input.checked = input.value === state.staff; });
  }

  /* ---------- Booking: days & slots ---------- */

  function tehranToday() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(new Date());
    const get = (t) => +parts.find((p) => p.type === t).value;
    return { y: get("year"), m: get("month"), d: get("day"), mins: get("hour") * 60 + get("minute") };
  }

  const persian = (opts) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", ...opts });
  const fmtWd = persian({ weekday: "short" });
  const fmtDay = persian({ day: "numeric" });
  const fmtMonth = persian({ month: "short" });
  const fmtFull = persian({ weekday: "long", day: "numeric", month: "long" });
  const fmtFullYear = persian({ day: "numeric", month: "long", year: "numeric" });

  const DAYS_AHEAD = 21;
  const PAGE = 7;
  const now = tehranToday();
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const date = new Date(Date.UTC(now.y, now.m - 1, now.d + i, 12));
    const week = (date.getUTCDay() + 1) % 7; // Saturday = 0, Friday = 6
    return { date, week, closed: week === 6, close: week === 5 ? 18 * 60 : 20 * 60, today: i === 0 };
  });
  const OPEN = 10 * 60;

  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h % 100;
  }

  function busy(staffId, dayIdx, mins) {
    return seeded(staffId + "|" + days[dayIdx].date.toISOString().slice(0, 10) + "|" + mins) < 32;
  }

  function slotFree(dayIdx, mins) {
    if (state.staff !== "any") return !busy(state.staff, dayIdx, mins);
    // "Any": every chosen department needs at least one free specialist.
    const cats = selectedCats();
    const need = cats.length ? cats : ["hair", "skin", "nails", "spa"];
    const check = cats.length ? (fn) => need.every(fn) : (fn) => need.some(fn);
    return check((c) => STAFF.some((m) => m.cats.includes(c) && !busy(m.id, dayIdx, mins)));
  }

  const stripEl = $("#day-strip");

  function renderDays() {
    stripEl.replaceChildren();
    const start = state.stripPage * PAGE;
    days.slice(start, start + PAGE).forEach((d, k) => {
      const idx = start + k;
      const b = el("button", "day");
      b.type = "button";
      b.setAttribute("role", "radio");
      const checked = state.day === idx;
      b.setAttribute("aria-checked", String(checked));
      b.dataset.idx = idx;
      b.append(
        el("span", "day-wd", d.today ? "امروز" : fmtWd.format(d.date)),
        el("span", "day-num", fmtDay.format(d.date)),
        el("span", "day-mo", d.closed ? "تعطیل" : fmtMonth.format(d.date))
      );
      b.setAttribute("aria-label", fmtFull.format(d.date) + (d.closed ? "، تعطیل" : ""));
      if (d.closed) b.disabled = true;
      b.addEventListener("click", () => {
        state.day = idx;
        state.time = null;
        $("#time-error").textContent = "";
        refreshAll();
      });
      stripEl.append(b);
    });
    // roving tabindex for the radiogroup
    const enabled = $$(".day:not(:disabled)", stripEl);
    const current = enabled.find((b) => b.getAttribute("aria-checked") === "true") || enabled[0];
    enabled.forEach((b) => { b.tabIndex = b === current ? 0 : -1; });
    $("#strip-prev").disabled = state.stripPage === 0;
    $("#strip-next").disabled = (state.stripPage + 1) * PAGE >= days.length;
  }

  function radioKeys(container, selector) {
    container.addEventListener("keydown", (e) => {
      const items = $$(selector + ":not(:disabled)", container);
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") n = Math.min(items.length - 1, i + 1);
      if (e.key === "ArrowRight" || e.key === "ArrowUp") n = Math.max(0, i - 1);
      if (n == null) return;
      e.preventDefault();
      items[n].focus();
      items[n].click();
      const again = $$(selector + ":not(:disabled)", container)[n];
      if (again) again.focus();
    });
  }

  function renderSlots() {
    const wrap = $("#slots");
    const head = $("#slots-head");
    wrap.replaceChildren();
    if (state.day == null) {
      head.textContent = "اول روز را انتخاب کنید.";
      return;
    }
    const d = days[state.day];
    const need = totalMinutes() || 30;
    head.textContent = fmtFull.format(d.date) + (state.selected.size ? " · ساعت‌هایی که " + duration(need) + " وقت آزاد دارند" : " · ساعت شروع");
    let any = false;
    for (let t = OPEN; t + need <= d.close; t += 30) {
      const pastToday = d.today && t < now.mins + 60;
      const free = !pastToday && slotFree(state.day, t);
      const b = el("button", "slot num", timeLabel(t));
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(state.time === t));
      b.disabled = !free;
      b.setAttribute("aria-label", "ساعت " + timeLabel(t) + (free ? "" : "، پر"));
      b.addEventListener("click", () => {
        state.time = t;
        $("#time-error").textContent = "";
        refreshAll();
      });
      if (free) any = true;
      wrap.append(b);
    }
    if (!any) {
      const longest = Math.max(...days.filter((x) => !x.closed).map((x) => x.close - OPEN));
      wrap.replaceChildren(el("p", "slots-empty", need > longest
        ? "این مجموعه خدمات (" + duration(need) + ") در یک روز کاری جا نمی‌شود؛ چند خدمت را بردارید یا دو نوبت جدا بگیرید."
        : "در این روز زمان آزادی به این اندازه نمانده؛ روز دیگری را امتحان کنید."));
    }
    const enabled = $$(".slot:not(:disabled)", wrap);
    const current = enabled.find((b) => b.getAttribute("aria-checked") === "true") || enabled[0];
    enabled.forEach((b) => { b.tabIndex = b === current ? 0 : -1; });
  }

  function validateTime() {
    // Drop a chosen time that no longer fits after services or staff change.
    if (state.day == null || state.time == null) return;
    const d = days[state.day];
    if (state.time + totalMinutes() > d.close || !slotFree(state.day, state.time)) {
      state.time = null;
      toast("ساعت انتخابی با مدت تازه جا نمی‌شود؛ دوباره ساعت را انتخاب کنید");
    }
  }

  /* ---------- Receipt ---------- */

  function whenText() {
    if (state.day == null) return null;
    const date = fmtFull.format(days[state.day].date);
    if (state.time == null) return date;
    return date + "، ساعت " + timeLabel(state.time);
  }

  function staffText() {
    if (state.staff === "any") {
      const cats = selectedCats();
      if (cats.length === 1) {
        const m = STAFF.find((s) => s.cats.includes(cats[0]) && (state.day == null || state.time == null || !busy(s.id, state.day, state.time)));
        return m ? m.name + " (اولین متخصص آزاد)" : "اولین متخصص آزاد";
      }
      return cats.length ? "متخصص هر بخش" : "فرقی نمی‌کند";
    }
    return staffById(state.staff).name;
  }

  function renderReceipt() {
    const list = $("#receipt-list");
    list.replaceChildren();
    const items = selectedServices();
    if (!items.length) {
      list.append(el("li", "receipt-empty", "هنوز خدمتی انتخاب نشده."));
    } else {
      items.forEach((s) => {
        const li = el("li");
        li.append(el("span", null, s.name), el("span", "num", toman(s.price)));
        list.append(li);
      });
      if ($("#c-first").checked) {
        const li = el("li");
        li.append(el("span", null, "گفت‌وگوی اولیه"), el("span", "num", "رایگان"));
        list.append(li);
      }
    }
    $("#r-staff").textContent = staffText();
    $("#r-when").textContent = whenText() || "انتخاب نشده";
    $("#r-duration").textContent = items.length ? duration(totalMinutes()) : "—";
    $("#r-total").textContent = toman(totalPrice());
    $(".receipt").classList.toggle("is-empty", !items.length);
    $(".receipt-total span").dataset.mobile = items.length ? fa(items.length) + " خدمت · " + duration(totalMinutes()) : "خدمتی انتخاب نشده";
  }

  function refreshAll() {
    syncMenuButtons();
    $$("#pick-groups input").forEach((i) => { i.checked = state.selected.has(i.value); });
    syncStaff();
    validateTime();
    renderDays();
    renderSlots();
    renderReceipt();
  }

  /* ---------- Contact & submit ---------- */

  function setError(input, errEl, msg) {
    errEl.textContent = msg;
    if (input) {
      if (msg) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
    return !msg;
  }

  const normPhone = (v) => toLatinDigits(v).replace(/[\s\-()]/g, "").replace(/^\+98/, "0").replace(/^0098/, "0");

  function validateName() {
    const v = $("#c-name").value.trim();
    return setError($("#c-name"), $("#c-name-error"), v.length < 3 ? "نام و نام خانوادگی را بنویسید." : "");
  }

  function validatePhone() {
    const v = normPhone($("#c-phone").value);
    let msg = "";
    if (!v) msg = "شمارهٔ موبایل را بنویسید؛ یادآوری نوبت به همین شماره می‌رسد.";
    else if (!/^09\d{9}$/.test(v)) msg = "شمارهٔ موبایل باید ۱۱ رقم و با ۰۹ شروع شود.";
    return setError($("#c-phone"), $("#c-phone-error"), msg);
  }

  function validateTerms() {
    return setError($("#c-terms"), $("#c-terms-error"), $("#c-terms").checked ? "" : "لطفاً شرایط لغو را تأیید کنید.");
  }

  function bookingCode() {
    let n = "";
    for (let i = 0; i < 5; i++) n += Math.floor(Math.random() * 10);
    return "MB-" + n.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function onSubmit(e) {
    e.preventDefault();
    const checks = [];
    const svcOk = state.selected.size > 0;
    $("#services-error").textContent = svcOk ? "" : "دست‌کم یک خدمت انتخاب کنید.";
    checks.push([svcOk, $("#pick-groups input")]);
    let timeMsg = "";
    if (state.day == null) timeMsg = "روز نوبت را انتخاب کنید.";
    else if (state.time == null) timeMsg = "ساعت شروع را انتخاب کنید.";
    $("#time-error").textContent = timeMsg;
    checks.push([!timeMsg, state.day == null ? $(".day:not(:disabled)") : ($(".slot:not(:disabled)") || $(".day:not(:disabled)"))]);
    checks.push([validateName(), $("#c-name")]);
    checks.push([validatePhone(), $("#c-phone")]);
    checks.push([validateTerms(), $("#c-terms")]);
    const firstBad = checks.find(([ok]) => !ok);
    if (firstBad) {
      if (firstBad[1]) firstBad[1].focus();
      toast("چند مورد کامل نشده؛ پیام‌های قرمز را ببینید");
      return;
    }

    const items = selectedServices();
    $("#s-title").textContent = $("#c-name").value.trim() + "، منتظرتان هستیم";
    $("#s-code").textContent = bookingCode();
    $("#s-when").textContent = whenText();
    $("#s-staff").textContent = staffText();
    $("#s-services").textContent = items.map((s) => s.name).join("، ");
    $("#s-duration").textContent = duration(totalMinutes()) + " (تا ساعت " + timeLabel(state.time + totalMinutes()) + ")";
    $("#s-total").textContent = toman(totalPrice());

    $("#book-form").hidden = true;
    $("#receipt").hidden = true;
    const success = $("#book-success");
    success.hidden = false;
    $("#book").scrollIntoView({ block: "start" });
    success.focus({ preventScroll: true });
  }

  function resetBooking() {
    state.selected.clear();
    state.staff = "any";
    state.day = null;
    state.time = null;
    state.stripPage = 0;
    $("#book-form").reset();
    $$("#book-form [aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    $$("#book-form .field-error").forEach((p) => { p.textContent = ""; });
    $("#book-success").hidden = true;
    $("#book-form").hidden = false;
    $("#receipt").hidden = false;
    refreshAll();
    $("#book-title").focus();
  }

  function initBooking() {
    buildPicks();
    buildStaffPicks();
    radioKeys(stripEl, ".day");
    radioKeys($("#slots"), ".slot");
    radioKeys($("#staff-picks"), "input");
    $("#strip-prev").addEventListener("click", () => { state.stripPage = Math.max(0, state.stripPage - 1); renderDays(); });
    $("#strip-next").addEventListener("click", () => { state.stripPage += 1; renderDays(); });
    $("#c-first").addEventListener("change", refreshAll);
    $("#c-name").addEventListener("blur", () => { if ($("#c-name").value) validateName(); });
    $("#c-phone").addEventListener("blur", () => { if ($("#c-phone").value) validatePhone(); });
    $("#c-phone").addEventListener("input", () => { if ($("#c-phone").getAttribute("aria-invalid")) validatePhone(); });
    $("#c-name").addEventListener("input", () => { if ($("#c-name").getAttribute("aria-invalid")) validateName(); });
    $("#c-terms").addEventListener("change", validateTerms);
    $("#book-form").addEventListener("submit", onSubmit);
    $("#book-again").addEventListener("click", resetBooking);
    // Pick the first open day so slots are visible straight away.
    state.day = days.findIndex((d) => !d.closed && (!d.today || now.mins < 15 * 60));
  }

  /* ---------- Gift card ---------- */

  function initGift() {
    const form = $("#gift-form");
    const card = $("#gift-card");
    const custom = $("#g-custom");
    const MIN = 300000, MAX = 20000000;

    const amountValue = () => {
      const r = form.querySelector('input[name="amount"]:checked').value;
      if (r !== "custom") return +r;
      const n = +toLatinDigits(custom.value).replace(/[^\d]/g, "");
      return n || 0;
    };

    function amountError() {
      const r = form.querySelector('input[name="amount"]:checked').value;
      if (r !== "custom") return "";
      const n = amountValue();
      if (!n) return "مبلغ دلخواه را بنویسید.";
      if (n < MIN) return "کمترین مبلغ " + toman(MIN) + " است.";
      if (n > MAX) return "بیشترین مبلغ " + toman(MAX) + " است.";
      if (n % 50000) return "مبلغ باید مضربی از ۵۰ هزار تومان باشد.";
      return "";
    }

    function paint() {
      const amt = amountValue();
      $("#gc-amount").replaceChildren(document.createTextNode((amt ? fa(amt) : "—") + " "), el("small", null, "تومان"));
      $("#gc-to").textContent = $("#g-to").value.trim() || "نام گیرنده";
      $("#gc-msg").textContent = $("#g-msg").value.trim() || "پیام شما اینجا نوشته می‌شود.";
      $("#gc-from").textContent = "از طرف: " + ($("#g-from").value.trim() || "—");
      card.dataset.theme = form.querySelector('input[name="theme"]:checked').value;
      $("#g-msg-count").textContent = fa($("#g-msg").value.length) + " از ۱۱۰";
      $("#custom-amount").hidden = form.querySelector('input[name="amount"]:checked').value !== "custom";
    }

    custom.addEventListener("input", () => {
      const digits = toLatinDigits(custom.value).replace(/[^\d]/g, "").slice(0, 9);
      custom.value = digits ? fa(+digits) : "";
      if (custom.getAttribute("aria-invalid")) setError(custom, $("#g-amount-error"), amountError());
      paint();
    });
    form.addEventListener("input", (e) => {
      if ((e.target.id === "g-to" || e.target.id === "g-from") && e.target.getAttribute("aria-invalid") && e.target.value.trim().length >= 2) {
        setError(e.target, $("#" + e.target.id + "-error"), "");
      }
      paint();
    });
    form.addEventListener("change", (e) => {
      if (e.target.name === "amount") {
        setError(custom, $("#g-amount-error"), "");
        if (e.target.value === "custom") { paint(); custom.focus(); }
      }
      paint();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const aOk = setError(custom, $("#g-amount-error"), amountError());
      const toOk = setError($("#g-to"), $("#g-to-error"), $("#g-to").value.trim().length < 2 ? "نام گیرنده را بنویسید." : "");
      const fromOk = setError($("#g-from"), $("#g-from-error"), $("#g-from").value.trim().length < 2 ? "نام خودتان را بنویسید." : "");
      if (!aOk) { custom.focus(); return; }
      if (!toOk) { $("#g-to").focus(); return; }
      if (!fromOk) { $("#g-from").focus(); return; }

      let code = "";
      for (let i = 0; i < 4; i++) code += "۰۱۲۳۴۵۶۷۸۹"[Math.floor(Math.random() * 10)];
      code = "MB-GIFT-" + code;
      $("#gc-code").textContent = code;
      const valid = new Date(Date.UTC(now.y + 1, now.m - 1, now.d, 12));
      const deliver = form.querySelector('input[name="deliver"]:checked').value;
      $("#gs-text").textContent = `کارت ${toman(amountValue())} برای ${$("#g-to").value.trim()} آماده شد.`;
      $("#gs-code").textContent = code;
      $("#gs-valid").textContent = fmtFullYear.format(valid);
      $("#gs-deliver").textContent = deliver === "sms" ? "پیامک به گیرنده" : "جعبهٔ کادویی، تحویل در سالن";
      card.classList.remove("is-issued");
      void card.offsetWidth;
      card.classList.add("is-issued");
      form.hidden = true;
      const ok = $("#gift-success");
      ok.hidden = false;
      ok.focus({ preventScroll: true });
      window.reveal(ok);
    });

    $("#gift-again").addEventListener("click", () => {
      form.reset();
      $$("#gift-form [aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
      $$("#gift-form .field-error").forEach((p) => { p.textContent = ""; });
      $("#gc-code").textContent = "MB-GIFT-····";
      card.classList.remove("is-issued");
      $("#gift-success").hidden = true;
      form.hidden = false;
      paint();
      $("#g-to").focus();
    });

    paint();
  }

  /* ---------- Init ---------- */

  document.addEventListener("DOMContentLoaded", () => {
    buildMenu();
    buildTeam();
    initBooking();
    refreshAll();
    initGift();
  });

  /* ---------- Look 1: folds of silk that follow the hand ---------- */

  function silk() {
    const canvas = $("#silk"), hero = canvas.parentElement;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const FRAG = `precision highp float;uniform vec2 size,hand;uniform float t,press;
      float cloth(vec2 p){float a=t*.16;vec2 q=p;
        q+=.42*vec2(sin(q.y*1.7+a*1.9),cos(q.x*1.4-a*1.3));q+=.26*vec2(sin(q.y*3.1-a*2.1+1.3),cos(q.x*2.7+a*1.6));
        float d=length(p-hand);q+=(p-hand)*press*.5*exp(-d*d*3.2);
        return .5*sin(q.x*3.1+q.y*2.2+a)+.27*sin(q.x*6.3-q.y*3.4-a*1.4)+.13*sin(q.x*12.5+q.y*7.+a*1.1);}
      void main(){vec2 p=(gl_FragCoord.xy-.5*size)/size.y*1.25;float e=.012;
        float h=cloth(p);vec3 n=normalize(vec3(h-cloth(p+vec2(e,0.)),h-cloth(p+vec2(0.,e)),e*2.6));
        vec3 l=normalize(vec3(-.45,.6,.62)),v=vec3(0.,0.,1.);
        float diff=max(dot(n,l),0.),sheen=pow(max(dot(n,normalize(l+v)),0.),26.),rim=pow(1.-max(n.z,0.),2.2);
        vec3 deep=vec3(.16,.02,.075),rose=vec3(.74,.23,.33),pale=vec3(1.,.72,.68);
        vec3 c=mix(deep,rose,diff*.95+h*.12);c+=pale*sheen*.62;c+=vec3(.75,.24,.42)*rim*.22;
        gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)*.018,1.);}`;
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
    const at = (n) => gl.getUniformLocation(program, n), U = { size: at("size"), hand: at("hand"), t: at("t"), press: at("press") };
    let x = 0, y = 0, toX = -0.4, toY = 0, press = 0, toPress = 0, on = true, asked = false, scale = 0.7, frames = 0, spent = 0, before = 0;
    const draw = (now) => { gl.uniform1f(U.t, now / 1000 + 30); gl.uniform2f(U.hand, x, y); gl.uniform1f(U.press, press); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => { canvas.width = Math.round(hero.clientWidth * scale); canvas.height = Math.round(hero.clientHeight * scale); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.size, canvas.width, canvas.height); draw(performance.now()); };
    const step = (now) => {
      asked = false;
      if (!on || document.hidden) { before = 0; return; }
      if (before) { spent += now - before; frames++; }
      before = now;
      if (frames === 40) { if (spent / frames > 30 && scale > 0.25) { scale *= 0.65; fit(); } frames = spent = 0; }
      x += (toX - x) * 0.05; y += (toY - y) * 0.05; press += (toPress - press) * 0.05; toPress *= 0.98;
      draw(now); again();
    };
    const again = () => { if (!asked) { asked = true; requestAnimationFrame(step); } };
    new ResizeObserver(fit).observe(hero);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hero.addEventListener("pointermove", (e) => { const b = hero.getBoundingClientRect(); toX = (e.clientX - b.left - b.width / 2) / b.height * 1.25; toY = -(e.clientY - b.top - b.height / 2) / b.height * 1.25; toPress = 1; }, { passive: true });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) again(); }).observe(hero);
    document.addEventListener("visibilitychange", again);
  }

  /* ---------- Look 2: pick a polish and the whole site wears it ---------- */

  const SHADES = [
    { name: "انار", tone: "#d31f3f", pale: "#ffd9dc", on: "#fff" },
    { name: "هلو", tone: "#ff8a5c", pale: "#ffe6d8", on: "#3a1206" },
    { name: "یاس", tone: "#9a6cf0", pale: "#eadfff", on: "#fff" },
    { name: "فیروزه", tone: "#0a8f95", pale: "#cdf3f1", on: "#fff" },
    { name: "خردل", tone: "#efb01c", pale: "#fff0c4", on: "#332200" },
    { name: "شکلات", tone: "#6b3324", pale: "#f0ddd4", on: "#fff" },
  ];

  function shades() {
    const box = $("#shades"), root = document.documentElement;
    const bottles = SHADES.map((s, i) => {
      const b = el("button", "polish");
      b.type = "button";
      b.style.setProperty("--p", s.tone);
      b.innerHTML = '<i class="polish-cap"></i><i class="polish-glass"></i>';
      b.append(el("span", null, s.name));
      b.setAttribute("aria-label", "لاک " + s.name);
      b.addEventListener("click", () => { clearInterval(tour); wear(i, b); });
      box.append(b);
      return b;
    });
    let now = -1;
    function wear(i, from) {
      now = i;
      const s = SHADES[i];
      bottles.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      root.style.setProperty("--tone", s.tone); root.style.setProperty("--pale", s.pale); root.style.setProperty("--on-tone", s.on);
      if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // A drop of the colour spreads from the bottle over the opening.
      const hero = $(".hero"), h = hero.getBoundingClientRect(), r = from.getBoundingClientRect(), drop = el("i", "spill");
      drop.style.cssText = `left:${r.left - h.left + r.width / 2}px;top:${r.top - h.top + r.height * 0.6}px;background:${s.pale}`;
      hero.prepend(drop);
      drop.animate([{ transform: "scale(0)" }, { transform: `scale(${Math.hypot(h.width, h.height) / 20})` }], { duration: 900, easing: "cubic-bezier(.3,.6,.2,1)", fill: "forwards" }).onfinish = () => { hero.style.background = s.pale; drop.remove(); };
    }
    const tour = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) wear((now + 1) % SHADES.length, bottles[(now + 1) % SHADES.length]); }, 4200);
    wear(0);
  }

  if (document.documentElement.dataset.look === "1") silk();
  if (document.documentElement.dataset.look === "2") shades();
})();
