/* پویش: course catalogue, placement test, Jalali timetable and enrollment. No dependencies. */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const faDigits = (s) => String(s).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const num = (n) => (window.fa ? window.fa.num(n) : faDigits(n));
  const toman = (n) => num(n) + " تومان";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollTo = (el) => el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

  /* ---------- Dates (Jalali via Intl) ---------- */
  const fmtDayMonth = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" });
  const fmtDayNum = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric" });
  const fmtWeekdayLong = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long" });
  const DAY_NAMES = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
  const DAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const satIndex = (d) => (d.getDay() + 1) % 7; /* Saturday = 0 */
  const sameDay = (a, b) => a.getTime() === b.getTime();

  const today = midnight(new Date());
  /* Term starts on the next Saturday (or today if it is Saturday). */
  const termStart = addDays(today, (7 - satIndex(today)) % 7);

  /* ---------- Data ---------- */
  const SUBJECT_LABEL = { english: "زبان انگلیسی", ielts: "آیلتس", german: "زبان آلمانی", kids: "برنامه‌نویسی کودکان" };
  const LEVEL_LABEL = { beginner: "مبتدی", intermediate: "متوسط", advanced: "پیشرفته" };

  const COURSES = [
    { id: "en-basic", subject: "english", mode: "online", level: "beginner", cefr: "A1–A2", title: "انگلیسی عمومی از پایه", days: [0, 2, 4], from: "18:00", to: "19:30", sessions: 24, price: 4800000, seats: 3, startWeek: 0, teacher: "بهرام توکلی" },
    { id: "en-talk", subject: "english", mode: "inperson", level: "intermediate", cefr: "B1", title: "مکالمهٔ انگلیسی سطح متوسط", days: [1, 3], from: "17:00", to: "19:00", sessions: 20, price: 5200000, seats: 5, startWeek: 0, teacher: "بهرام توکلی" },
    { id: "en-adv", subject: "english", mode: "online", level: "advanced", cefr: "B2–C1", title: "انگلیسی پیشرفته؛ بحث و نوشتن", days: [0, 4], from: "20:00", to: "21:30", sessions: 20, price: 5600000, seats: 2, startWeek: 0, teacher: "مریم کاظمی" },
    { id: "ielts-ac", subject: "ielts", mode: "inperson", level: "advanced", cefr: "B2+", title: "آیلتس آکادمیک فشرده", days: [1, 3], from: "19:30", to: "21:30", sessions: 18, price: 9800000, seats: 4, startWeek: 0, teacher: "مریم کاظمی" },
    { id: "ielts-gt", subject: "ielts", mode: "online", level: "intermediate", cefr: "B1+", title: "آیلتس جنرال آنلاین", days: [2, 5], from: "20:00", to: "22:00", sessions: 16, price: 7400000, seats: 6, startWeek: 1, teacher: "مریم کاظمی" },
    { id: "de-a1", subject: "german", mode: "inperson", level: "beginner", cefr: "A1", title: "آلمانی از صفر", days: [0, 2], from: "16:00", to: "17:30", sessions: 24, price: 6200000, seats: 1, startWeek: 0, teacher: "آرش نیک‌نام" },
    { id: "de-b1", subject: "german", mode: "online", level: "intermediate", cefr: "B1", title: "آلمانی B1 و آمادگی گوته", days: [1, 4], from: "15:00", to: "16:30", sessions: 22, price: 7000000, seats: 0, startWeek: 0, teacher: "آرش نیک‌نام" },
    { id: "kids-scratch", subject: "kids", mode: "inperson", level: "beginner", cefr: "۸ تا ۱۱ سال", title: "بازی‌سازی با اسکرچ", days: [5], from: "10:00", to: "12:00", sessions: 12, price: 3900000, seats: 4, startWeek: 0, teacher: "نگار صالحی" },
    { id: "kids-python", subject: "kids", mode: "online", level: "intermediate", cefr: "۱۲ تا ۱۵ سال", title: "پایتون برای نوجوان‌ها", days: [3, 5], from: "15:00", to: "16:30", sessions: 16, price: 4600000, seats: 5, startWeek: 1, teacher: "نگار صالحی" },
  ];
  const CAPACITY = 8;
  const byId = (id) => COURSES.find((c) => c.id === id);

  COURSES.forEach((c) => {
    const first = addDays(termStart, c.startWeek * 7 + c.days[0]);
    c.start = first;
    c.weeks = Math.ceil(c.sessions / c.days.length);
  });

  const daysText = (c) => c.days.map((d) => DAY_NAMES[d]).join(c.days.length > 2 ? "، " : " و ").replace(/، ([^،]+)$/, " و $1");
  const iso = (t) => "\u2068" + faDigits(t) + "\u2069";
  const timeText = (c) => iso(c.from) + " تا " + iso(c.to);

  const ICON = {
    cal: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    clock: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    flag: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    screen: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 21h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>',
  };
  const modeTag = (c) => '<span class="mode-tag">' + (c.mode === "online" ? ICON.screen + "آنلاین" : ICON.pin + "حضوری") + "</span>";

  /* ---------- Catalogue ---------- */
  const grid = $("#course-grid");
  const empty = $("#course-empty");
  const countEl = $("#result-count");
  const levelSel = $("#level-filter");
  const filter = { subject: "all", mode: "all", level: "all" };

  function card(c) {
    const full = c.seats === 0;
    const taken = CAPACITY - c.seats;
    let dots = "";
    for (let i = 0; i < CAPACITY; i++) dots += i < taken ? "<i></i>" : '<i class="free"></i>';
    const seatsText = full ? "ظرفیت تکمیل" : c.seats <= 2 ? '<span class="low">فقط ' + num(c.seats) + " جای خالی</span>" : num(c.seats) + " جای خالی";
    const isAge = c.subject === "kids";
    return '<li class="course' + (full ? " is-full" : "") + '" data-subject="' + c.subject + '">' +
      '<div class="course-top"><span class="course-subject">' + SUBJECT_LABEL[c.subject] + "</span>" + (full ? '<span class="full-badge">تکمیل شد</span>' : "") + modeTag(c) + "</div>" +
      '<div class="course-body">' +
        '<h3 class="course-title">' + c.title + "</h3>" +
        '<div class="course-level"><span class="level-chip">' + LEVEL_LABEL[c.level] + "</span>" +
          '<span class="level-chip"' + (isAge ? "" : ' dir="ltr"') + ">" + c.cefr + "</span></div>" +
        '<dl class="course-facts">' +
          "<div>" + ICON.cal + "<dt>روزها</dt><dd>" + daysText(c) + "</dd></div>" +
          "<div>" + ICON.clock + "<dt>ساعت و جلسه</dt><dd>" + timeText(c) + " · " + num(c.sessions) + " جلسه</dd></div>" +
          "<div>" + ICON.flag + "<dt>شروع</dt><dd>شروع " + fmtWeekdayLong.format(c.start) + "</dd></div>" +
          "<div>" + ICON.user + "<dt>استاد</dt><dd>" + c.teacher + "</dd></div>" +
        "</dl>" +
        '<div class="seats"><div class="seats-row"><span>ظرفیت ' + num(CAPACITY) + " نفر</span>" + seatsText + '</div><div class="seat-dots" aria-hidden="true">' + dots + "</div></div>" +
        '<div class="course-foot"><p class="price"><small>شهریهٔ کل دوره</small><strong>' + toman(c.price) + "</strong></p>" +
          (full
            ? '<button type="button" class="btn btn-ghost" data-wait="' + c.id + '">لیست انتظار</button>'
            : '<button type="button" class="btn btn-primary" data-enroll="' + c.id + '" aria-label="ثبت‌نام در ' + c.title + '">ثبت‌نام</button>') +
        "</div>" +
      "</div></li>";
  }

  function renderCourses() {
    const list = COURSES.filter((c) =>
      (filter.subject === "all" || c.subject === filter.subject) &&
      (filter.mode === "all" || c.mode === filter.mode) &&
      (filter.level === "all" || c.level === filter.level));
    grid.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    countEl.textContent = list.length ? num(list.length) + " دوره پیدا شد" : "دوره‌ای پیدا نشد";
  }

  function setSubject(s) {
    filter.subject = s;
    $$(".chip[data-subject]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.subject === s)));
    renderCourses();
  }

  $$(".chip[data-subject]").forEach((b) => b.addEventListener("click", () => setSubject(b.dataset.subject)));
  $$('input[name="mode"]').forEach((r) => r.addEventListener("change", () => { filter.mode = r.value; renderCourses(); }));
  levelSel.addEventListener("change", () => { filter.level = levelSel.value; renderCourses(); });
  $("#reset-filters").addEventListener("click", () => {
    filter.mode = "all"; filter.level = "all";
    $('input[name="mode"][value="all"]').checked = true;
    levelSel.value = "all";
    setSubject("all");
  });
  $$(".subject-tile").forEach((t) => t.addEventListener("click", () => {
    setSubject(t.dataset.jump);
    scrollTo($("#courses"));
  }));

  grid.addEventListener("click", (e) => {
    const en = e.target.closest("[data-enroll]");
    if (en) { pickCourse(en.dataset.enroll, true); return; }
    const w = e.target.closest("[data-wait]");
    if (w) window.toast && window.toast("در لیست انتظار «" + byId(w.dataset.wait).title + "» قرار گرفتید (نمایشی).");
  });

  /* ---------- Placement test ---------- */
  const QUESTIONS = [
    { q: "She ___ a teacher at our school.", o: ["is", "are", "am", "be"], a: 0 },
    { q: "I ___ to the cinema with my brother last weekend.", o: ["go", "gone", "went", "going"], a: 2 },
    { q: "Sorry, there isn't ___ milk left in the fridge.", o: ["some", "any", "many", "a"], a: 1 },
    { q: "If it rains tomorrow, we ___ at home.", o: ["stay", "stayed", "would stay", "will stay"], a: 3 },
    { q: "I have known her ___ we were children.", o: ["since", "for", "during", "while"], a: 0 },
    { q: "The report ___ by the manager before the meeting started.", o: ["has approved", "had been approved", "was approving", "approves"], a: 1 },
    { q: "Which word is closest in meaning to “reluctant”?", o: ["excited", "careful", "unwilling", "lucky"], a: 2 },
    { q: "___ had I sat down than the phone rang.", o: ["Hardly", "As soon", "Barely", "No sooner"], a: 3 },
  ];
  const LEVELS = {
    A1: { name: "شروع‌کننده", desc: "جمله‌های ساده را می‌شناسی ولی هنوز پایهٔ گرامر محکم نیست. از اول و با سرعت درست شروع کن.", rec: "en-basic" },
    A2: { name: "پایه", desc: "گذشته و حال را بلدی و با جمله‌های کوتاه منظورت را می‌رسانی. نیمهٔ دوم دورهٔ پایه برایت مناسب است.", rec: "en-basic" },
    B1: { name: "متوسط", desc: "می‌توانی دربارهٔ تجربه‌ها و برنامه‌هایت حرف بزنی. حالا وقت روان‌شدن در مکالمه است.", rec: "en-talk" },
    B2: { name: "بالای متوسط", desc: "ساختارهای پیچیده را می‌فهمی. با تمرین نوشتن و بحث، آمادهٔ آیلتس می‌شوی.", rec: "en-adv" },
    C1: { name: "پیشرفته", desc: "دقت گرامری‌ات بالاست. یک دورهٔ فشردهٔ آیلتس برای گرفتن نمرهٔ هدف کافی است.", rec: "ielts-ac" },
  };
  const ORDER = ["A1", "A2", "B1", "B2", "C1"];

  const qStart = $("#quiz-start"), qRun = $("#quiz-run"), qResult = $("#quiz-result");
  const qStep = $("#quiz-step"), qBar = $("#quiz-bar"), qLegend = $("#quiz-legend"), qPrompt = $("#quiz-prompt"), qOpts = $("#quiz-options"), qErr = $("#quiz-error");
  const qBack = $("#quiz-back"), qNext = $("#quiz-next");
  let qi = 0, answers = [], resultLevel = null;

  function escapeHtml(s) { return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  function showQuestion(focus) {
    const Q = QUESTIONS[qi];
    qStep.textContent = "سؤال " + num(qi + 1) + " از " + num(QUESTIONS.length);
    qBar.style.width = ((qi) / QUESTIONS.length) * 100 + "%";
    qLegend.textContent = "جای خالی را با گزینهٔ درست پر کنید";
    if (qi === 6) qLegend.textContent = "نزدیک‌ترین معنی را انتخاب کنید";
    qPrompt.innerHTML = escapeHtml(Q.q).replace("___", '<mark>_____</mark>');
    qOpts.innerHTML = Q.o.map((o, i) =>
      '<label class="opt" lang="en"><input type="radio" name="ans" value="' + i + '"' + (answers[qi] === i ? " checked" : "") + "><span>" + escapeHtml(o) + "</span></label>").join("") +
      '<label class="opt opt-idk"><input type="radio" name="ans" value="idk"' + (answers[qi] === "idk" ? " checked" : "") + "><span>نمی‌دانم</span></label>";
    qErr.textContent = "";
    qBack.disabled = qi === 0;
    qNext.textContent = qi === QUESTIONS.length - 1 ? "دیدن نتیجه" : "بعدی";
    if (focus) { qLegend.focus({ preventScroll: true }); window.reveal(qRun); }
  }

  qOpts.addEventListener("change", () => { qErr.textContent = ""; });

  $("#quiz-begin").addEventListener("click", () => {
    qi = 0; answers = [];
    qStart.hidden = true; qResult.hidden = true; qRun.hidden = false;
    showQuestion(true);
  });

  qBack.addEventListener("click", () => { if (qi > 0) { qi--; showQuestion(true); } });

  qRun.addEventListener("submit", (e) => {
    e.preventDefault();
    const picked = $('input[name="ans"]:checked', qOpts);
    if (!picked) { qErr.textContent = "یک گزینه را انتخاب کنید؛ اگر مطمئن نیستید «نمی‌دانم» را بزنید."; return; }
    answers[qi] = picked.value === "idk" ? "idk" : Number(picked.value);
    if (qi < QUESTIONS.length - 1) { qi++; showQuestion(true); return; }
    showResult();
  });

  function showResult() {
    const score = answers.reduce((s, a, i) => s + (a === QUESTIONS[i].a ? 1 : 0), 0);
    const lv = score <= 1 ? "A1" : score <= 3 ? "A2" : score <= 5 ? "B1" : score <= 7 ? "B2" : "C1";
    resultLevel = lv;
    const L = LEVELS[lv];
    const c = byId(L.rec);
    $("#result-level").textContent = lv;
    $("#result-name").textContent = "سطح " + L.name;
    $("#result-score").textContent = num(score) + " پاسخ درست از " + num(QUESTIONS.length);
    $("#result-desc").textContent = L.desc;
    $$("#result-scale span").forEach((s) => s.classList.toggle("on", s.textContent === lv));
    $$(".cefr li").forEach((li) => li.classList.toggle("on", li.dataset.lv === lv));
    $("#result-rec").innerHTML =
      '<span class="rec-icon">' + ICON.flag + "</span><span><span class=\"rec-k\">دورهٔ پیشنهادی</span><br><span class=\"rec-t\">" + c.title + "</span><br>" +
      '<span class="rec-m">' + daysText(c) + " · " + timeText(c) + " · " + (c.mode === "online" ? "آنلاین" : "حضوری") + "</span></span>";
    qBar.style.width = "100%";
    qRun.hidden = true; qResult.hidden = false;
    qResult.focus({ preventScroll: true });
    window.reveal(qResult);
    updateLevelNote();
  }

  $("#quiz-again").addEventListener("click", () => {
    qi = 0; answers = [];
    qResult.hidden = true; qRun.hidden = false;
    $$(".cefr li").forEach((li) => li.classList.remove("on"));
    showQuestion(true);
  });
  $("#result-enroll").addEventListener("click", () => { if (resultLevel) pickCourse(LEVELS[resultLevel].rec, true); });

  /* ---------- Timetable ---------- */
  const ttGrid = $("#tt-grid"), ttDays = $("#tt-days"), ttList = $("#tt-list");
  const weekLabel = $("#week-label"), weekPrev = $("#week-prev"), weekNext = $("#week-next");
  const MAX_WEEK = 5;
  const START_H = 10, ROWS = 24; /* 10:00 to 22:00 in half hours */
  const shown = { english: true, ielts: true, german: true, kids: true };
  let week = 0, selDay = null;

  const toRow = (t) => { const [h, m] = t.split(":").map(Number); return (h - START_H) * 2 + (m >= 30 ? 1 : 0) + (m % 30 ? 0 : 0); };

  function sessionsOn(dayIdx) {
    return COURSES
      .filter((c) => shown[c.subject] && c.days.includes(dayIdx) && week >= c.startWeek && week < c.startWeek + c.weeks)
      .sort((a, b) => a.from.localeCompare(b.from));
  }

  function slotHtml(c, dayIdx, list) {
    const first = week === c.startWeek && dayIdx === c.days[0];
    const r1 = toRow(c.from) + 2, r2 = toRow(c.to) + 2;
    const pos = list ? "" : ' style="grid-column:' + (dayIdx + 2) + ";grid-row:" + r1 + " / " + r2 + '"';
    const label = c.title + "، " + DAY_NAMES[dayIdx] + " " + timeText(c) + "، " + (c.mode === "online" ? "آنلاین" : "حضوری") + (c.seats === 0 ? "، ظرفیت تکمیل" : "");
    return '<button type="button" class="slot" data-subject="' + c.subject + '" data-pick="' + c.id + '"' + pos + ' aria-label="' + label + '">' +
      (list ? '<span class="when">' + iso(c.from) + "</span><span>" : "") +
      (c.mode === "online" ? '<span class="on-icon">' + ICON.screen + "</span>" : "") +
      (first ? '<span class="first">جلسهٔ اول</span>' : "") +
      "<b>" + c.title + "</b><span class=\"t\">" + timeText(c) + (list ? " · " + (c.mode === "online" ? "آنلاین" : "حضوری") + " · " + c.teacher : "") + "</span>" +
      (list ? "</span>" : "") + "</button>";
  }

  function renderTimetable() {
    const ws = addDays(termStart, week * 7);
    const we = addDays(ws, 6);
    weekLabel.innerHTML = "هفتهٔ " + num(week + 1) + " ترم<small>" + fmtDayMonth.format(ws) + " تا " + fmtDayMonth.format(we) + "</small>";
    weekPrev.disabled = week === 0;
    weekNext.disabled = week === MAX_WEEK;

    /* Desktop grid */
    let h = '<div class="tt-head" style="grid-column:1"></div>';
    for (let d = 0; d < 7; d++) {
      const date = addDays(ws, d);
      h += '<div class="tt-head' + (sameDay(date, today) ? " today" : "") + '" style="grid-column:' + (d + 2) + '"><b>' + DAY_NAMES[d] + "</b><span>" + fmtDayMonth.format(date) + "</span></div>";
    }
    for (let r = 0; r < ROWS; r += 2) {
      h += '<span class="tt-time num" style="grid-row:' + (r + 2) + '">' + faDigits((START_H + r / 2) + ":00") + "</span>";
      h += '<span class="tt-line" style="grid-row:' + (r + 2) + '"></span>';
    }
    for (let d = 0; d < 7; d++) h += '<span class="tt-col' + (d === 6 ? " closed" : "") + '" style="grid-column:' + (d + 2) + '"></span>';
    h += '<span class="tt-closed-label" style="grid-column:8">تعطیل</span>';
    for (let d = 0; d < 6; d++) sessionsOn(d).forEach((c) => { h += slotHtml(c, d, false); });
    ttGrid.innerHTML = h;

    /* Mobile day tabs + list */
    if (selDay === null) selDay = 0;
    let tabs = "";
    for (let d = 0; d < 7; d++) {
      const date = addDays(ws, d);
      const n = d === 6 ? 0 : sessionsOn(d).length;
      tabs += '<button type="button" role="tab" class="day-tab' + (sameDay(date, today) ? " today" : "") + '" id="day-tab-' + d + '" aria-selected="' + (d === selDay) + '" tabindex="' + (d === selDay ? 0 : -1) + '" data-day="' + d + '" aria-label="' + fmtWeekdayLong.format(date) + "، " + (n ? num(n) + " کلاس" : "بدون کلاس") + '">' +
        "<b>" + DAY_SHORT[d] + "</b><span>" + fmtDayNum.format(date) + '</span><i class="count' + (n ? "" : " none") + '"></i></button>';
    }
    ttDays.innerHTML = tabs;
    ttList.setAttribute("aria-labelledby", "day-tab-" + selDay);
    const items = selDay === 6 ? [] : sessionsOn(selDay);
    ttList.innerHTML = items.length
      ? items.map((c) => slotHtml(c, selDay, true)).join("")
      : '<p class="tt-empty">' + (selDay === 6 ? "جمعه‌ها آموزشگاه تعطیل است." : "در این روز کلاسی با فیلتر انتخابی نیست.") + "</p>";
  }

  weekPrev.addEventListener("click", () => { if (week > 0) { week--; renderTimetable(); } });
  weekNext.addEventListener("click", () => { if (week < MAX_WEEK) { week++; renderTimetable(); } });
  ttDays.addEventListener("click", (e) => {
    const t = e.target.closest("[data-day]");
    if (!t) return;
    selDay = Number(t.dataset.day);
    renderTimetable();
    $("#day-tab-" + selDay).focus();
  });
  ttDays.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    /* RTL: left arrow moves forward */
    if (e.key === "ArrowLeft") selDay = (selDay + 1) % 7;
    if (e.key === "ArrowRight") selDay = (selDay + 6) % 7;
    if (e.key === "Home") selDay = 0;
    if (e.key === "End") selDay = 6;
    renderTimetable();
    $("#day-tab-" + selDay).focus();
  });
  $$(".legend-chip").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.tt;
    shown[k] = !shown[k];
    b.setAttribute("aria-pressed", String(shown[k]));
    renderTimetable();
  }));
  $("#timetable").addEventListener("click", (e) => {
    const s = e.target.closest("[data-pick]");
    if (!s) return;
    const c = byId(s.dataset.pick);
    if (c.seats === 0) { window.toast && window.toast("«" + c.title + "» ظرفیتش تکمیل است؛ از کاتالوگ به لیست انتظار بپیوندید."); return; }
    pickCourse(c.id, true);
  });

  /* ---------- Enrollment ---------- */
  const form = $("#enroll-form");
  const courseSel = $("#f-course");
  const summaryBody = $("#summary-body");
  const enrollGrid = $(".enroll-grid");
  const success = $("#success");

  courseSel.innerHTML = '<option value="">یک دوره انتخاب کنید</option>' +
    Object.keys(SUBJECT_LABEL).map((s) =>
      '<optgroup label="' + SUBJECT_LABEL[s] + '">' +
      COURSES.filter((c) => c.subject === s).map((c) =>
        '<option value="' + c.id + '"' + (c.seats === 0 ? " disabled" : "") + ">" + c.title + " · " + (c.mode === "online" ? "آنلاین" : "حضوری") + (c.seats === 0 ? " (تکمیل)" : "") + "</option>").join("") +
      "</optgroup>").join("");

  const round = (n) => Math.round(n / 1000) * 1000;

  function plan() { const p = $('input[name="plan"]:checked', form); return p ? p.value : null; }

  function installments(c) {
    const a1 = round(c.price * 0.4), a2 = round(c.price * 0.3), a3 = c.price - a1 - a2;
    return [
      { n: 1, date: today, amount: a1, label: "هنگام ثبت‌نام" },
      { n: 2, date: addDays(today, 30), amount: a2 },
      { n: 3, date: addDays(today, 60), amount: a3 },
    ];
  }

  function renderSummary() {
    const c = byId(courseSel.value);
    if (!c) {
      summaryBody.innerHTML = '<p class="sum-empty">دوره را از فهرست، کاتالوگ یا برنامهٔ هفته انتخاب کنید تا شهریه و قسط‌ها اینجا حساب شود.</p>';
      return;
    }
    const p = plan();
    let h = '<p class="sum-course">' + c.title + "</p>" +
      '<p class="sum-meta">' + daysText(c) + " · " + timeText(c) + " · " + (c.mode === "online" ? "آنلاین" : "حضوری") + "</p>" +
      '<dl class="sum-rows">' +
        "<div><dt>شروع</dt><dd>" + fmtWeekdayLong.format(c.start) + "</dd></div>" +
        "<div><dt>تعداد جلسه</dt><dd>" + num(c.sessions) + " جلسهٔ " + num(minutes(c)) + " دقیقه‌ای</dd></div>" +
        "<div><dt>شهریهٔ دوره</dt><dd>" + toman(c.price) + "</dd></div>";
    if (p === "full") {
      const off = round(c.price * 0.05);
      h += '<div class="discount"><dt>تخفیف پرداخت یکجا</dt><dd>− ' + toman(off) + "</dd></div></dl>" +
        '<div class="sum-total"><span>قابل پرداخت</span><strong>' + toman(c.price - off) + "</strong></div>";
    } else if (p === "install") {
      h += "</dl><div class=\"installments\">" + installments(c).map((i) =>
        '<div class="inst' + (i.n === 1 ? " now" : "") + '"><span class="n">' + num(i.n) + '</span><span class="d"><b>قسط ' + ["اول", "دوم", "سوم"][i.n - 1] + "</b>" + (i.label || fmtDayMonth.format(i.date)) + '</span><span class="a">' + toman(i.amount) + "</span></div>").join("") +
        '</div><div class="sum-total"><span>جمع، بدون کارمزد</span><strong>' + toman(c.price) + "</strong></div>";
    } else {
      h += "</dl><p class=\"sum-empty\">روش پرداخت را انتخاب کنید: یکجا با ۵٪ تخفیف یا سه قسط.</p>";
    }
    if (c.seats <= 2) h += '<p class="sum-seats">فقط ' + num(c.seats) + " جای خالی مانده</p>";
    summaryBody.innerHTML = h;
  }

  function minutes(c) {
    const m = (t) => { const [h, mm] = t.split(":").map(Number); return h * 60 + mm; };
    return m(c.to) - m(c.from);
  }

  function updateLevelNote() {
    const note = $("#level-note");
    if (!resultLevel) { note.hidden = true; return; }
    const rec = byId(LEVELS[resultLevel].rec);
    const c = byId(courseSel.value);
    note.hidden = false;
    note.innerHTML = "سطح تو در تست: <b>" + resultLevel + "</b>" +
      (c && c.subject !== "kids" && c.id !== rec.id ? " · دورهٔ پیشنهادی برای این سطح «" + rec.title + "» است." : c && c.id === rec.id ? " · این دوره با سطحت جور است." : "");
  }

  function pickCourse(id, go) {
    courseSel.value = id;
    setError(courseSel, "");
    renderSummary();
    updateLevelNote();
    if (go) {
      if (enrollGrid.classList.contains("done")) resetEnroll();
      scrollTo($("#enroll"));
      setTimeout(() => courseSel.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    }
  }

  courseSel.addEventListener("change", () => { setError(courseSel, ""); renderSummary(); updateLevelNote(); });
  $$('input[name="plan"]', form).forEach((r) => r.addEventListener("change", () => { setError($(".plan", form), ""); renderSummary(); }));

  function setError(el, msg) {
    const id = el.getAttribute("aria-describedby");
    const box = id && document.getElementById(id.split(" ")[0]);
    if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    if (box) box.textContent = msg;
  }

  const normDigits = (s) => s.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const cleanPhone = (s) => normDigits(s).replace(/[\s\-()]/g, "");
  const phoneOk = (s) => /^(\+98|0098|0)?9\d{9}$/.test(cleanPhone(s));

  ["#f-name", "#f-phone"].forEach((s) => $(s).addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) setError(e.target, ""); }));
  $("#f-terms").addEventListener("change", (e) => setError(e.target, ""));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#f-name"), phone = $("#f-phone"), terms = $("#f-terms"), planBox = $(".plan", form);
    const errs = [];
    const n = name.value.trim();
    if (n.length < 3 || !/\s/.test(n)) { setError(name, "نام و نام خانوادگی را کامل بنویسید."); errs.push(name); } else setError(name, "");
    if (!phone.value.trim()) { setError(phone, "شمارهٔ موبایل را وارد کنید."); errs.push(phone); }
    else if (!phoneOk(phone.value)) { setError(phone, "شماره باید ۱۱ رقمی و با ۰۹ شروع شود."); errs.push(phone); }
    else setError(phone, "");
    if (!courseSel.value) { setError(courseSel, "یک دوره انتخاب کنید."); errs.push(courseSel); } else setError(courseSel, "");
    if (!plan()) { setError(planBox, "روش پرداخت را انتخاب کنید."); errs.push($('input[name="plan"]', form)); } else setError(planBox, "");
    if (!terms.checked) { setError(terms, "برای ادامه، قوانین آموزشگاه را تأیید کنید."); errs.push(terms); } else setError(terms, "");
    if (errs.length) { errs[0].focus(); return; }

    const c = byId(courseSel.value);
    const p = plan();
    const code = "PY-" + faDigits(String(Math.floor(100000 + Math.random() * 900000)));
    const pay = p === "full" ? c.price - round(c.price * 0.05) : installments(c)[0].amount;
    $("#success-list").innerHTML =
      "<div><dt>کد پیگیری</dt><dd dir=\"ltr\">" + code + "</dd></div>" +
      "<div><dt>زبان‌آموز</dt><dd>" + escapeHtml(n) + "</dd></div>" +
      "<div><dt>دوره</dt><dd>" + c.title + "</dd></div>" +
      "<div><dt>جلسهٔ اول</dt><dd>" + fmtWeekdayLong.format(c.start) + "، ساعت " + faDigits(c.from) + "</dd></div>" +
      "<div><dt>روش پرداخت</dt><dd>" + (p === "full" ? "یکجا با ۵٪ تخفیف" : "سه قسط بدون کارمزد") + "</dd></div>" +
      "<div><dt>" + (p === "full" ? "مبلغ پرداخت" : "قسط اول") + "</dt><dd>" + toman(pay) + "</dd></div>";
    $("#success-pay").textContent = p === "full" ? "کل شهریه" : "قسط اول";
    enrollGrid.classList.add("done");
    success.hidden = false;
    scrollTo($("#enroll"));
    success.focus({ preventScroll: true });
  });

  function resetEnroll() {
    form.reset();
    $$("[aria-invalid]", form).forEach((el) => setError(el, ""));
    enrollGrid.classList.remove("done");
    success.hidden = true;
    renderSummary();
    updateLevelNote();
  }
  $("#new-enroll").addEventListener("click", () => { resetEnroll(); $("#f-name").focus({ preventScroll: true }); window.reveal(form); });

  /* ---------- Init ---------- */
  renderCourses();
  renderTimetable();
  renderSummary();

  /* ---------- Look 1: a globe made of letters ---------- */

  function globe() {
    const box = $("#globe"), canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    const SETS = [
      { label: "انگلیسی", hello: "Hello!", dir: "ltr", glyphs: "ABCDEFGHIJKLMNOPQRSTUVWXYZabdeghkmnqrty&?!".split("") },
      { label: "آلمانی", hello: "Hallo!", dir: "ltr", glyphs: "ÄÖÜßAEIKLMNRSTWZäöüßder die das ein ich und wir".split(/(?=[A-ZÄÖÜäöüß])| /).filter(Boolean) },
      { label: "کدنویسی", hello: "<hi/>", dir: "ltr", glyphs: ["{", "}", "<", ">", "/", "( )", "[ ]", "=", "+", "#", "0", "1", "if", "for", ";", "=>", "&&", "*", "%", "var"] },
      { label: "فارسی", hello: "سلام!", dir: "rtl", glyphs: "ا ب پ ت ج چ ح خ د ر ز ژ س ش ص ط ع غ ف ق ک گ ل م ن و ه ی".split(" ") },
    ];
    const N = 190, points = [], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (let i = 0; i < N; i++) { const y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; points.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    canvas.setAttribute("aria-hidden", "true");
    const word = document.createElement("p"), tabs = document.createElement("div");
    word.className = "globe-word"; tabs.className = "globe-tabs"; tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "زبان");
    box.append(canvas, word, tabs);
    let set = 0, sprites = [], turn = 0.4, tilt = -0.25, speed = 0.004, burst = 0, drag = null, on = true, asked = false, side = 0, ratio = 1;
    const paint = (i) => {
      sprites = SETS[i].glyphs.map((g, k) => {
        const c = document.createElement("canvas"), x = c.getContext("2d");
        c.width = c.height = 96;
        x.font = `800 ${g.length > 1 ? 40 : 60}px Vazirmatn, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = k % 5 === 0 ? "#ffb08f" : k % 7 === 0 ? "#ffe38a" : "#f3fff8";
        x.fillText(g, 48, 52);
        return c;
      });
    };
    const draw = () => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, side, side);
      const R = side * 0.4 * (1 + burst * 0.5), cy = Math.cos(turn), sy = Math.sin(turn), cx = Math.cos(tilt), sx = Math.sin(tilt);
      points.map(([x, y, z], i) => { const a = x * cy + z * sy, b = z * cy - x * sy; return [a, y * cx - b * sx, y * sx + b * cx, i]; })
        .sort((a, b) => a[2] - b[2])
        .forEach(([x, y, z, i]) => {
          const near = (z + 1) / 2, size = side * (0.028 + 0.075 * near * near);
          ctx.globalAlpha = 0.12 + 0.88 * near * near;
          ctx.drawImage(sprites[i % sprites.length], side / 2 + x * R * (1 + near * 0.12) - size / 2, side / 2 + y * R * (1 + near * 0.12) - size / 2, size, size);
        });
    };
    const step = () => {
      asked = false;
      if (!on || document.hidden) return;
      if (!drag) { turn += speed; speed += (0.004 - speed) * 0.03; tilt += (-0.25 - tilt) * 0.02; }
      burst *= 0.93;
      draw(); again();
    };
    const again = () => { if (!asked && !still) { asked = true; requestAnimationFrame(step); } };
    const show = (i) => {
      set = i; paint(i); burst = still ? 0 : 1; speed = 0.09;
      word.textContent = SETS[i].hello; word.dir = SETS[i].dir;
      word.animate && !still && word.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "cubic-bezier(.2,1.5,.4,1)" });
      [...tabs.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      draw(); again();
    };
    SETS.forEach((s, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = s.label; b.addEventListener("click", () => { clearInterval(tour); show(i); }); tabs.append(b); });
    new ResizeObserver(() => { side = canvas.clientWidth; ratio = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.height = Math.round(side * ratio); draw(); }).observe(canvas);
    canvas.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; });
    addEventListener("pointermove", (e) => { if (!drag) return; speed = (e.clientX - drag[0]) * 0.006; turn += speed; tilt = Math.max(-1, Math.min(1, tilt + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; if (still) draw(); }, { passive: true });
    ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => { drag = null; }));
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) again(); }).observe(box);
    document.addEventListener("visibilitychange", again);
    const tour = still ? 0 : setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) show((set + 1) % SETS.length); }, 4600);
    paint(0);
    (document.fonts ? document.fonts.load("800 60px Vazirmatn") : Promise.resolve()).finally(() => show(0));
  }

  /* ---------- Look 2: flash cards to play with, right in the opening ---------- */

  function flashCards() {
    const box = $("#flash");
    const WORDS = [["curious", "کنجکاو", "en", "A2"], ["to look forward to", "مشتاقِ چیزی بودن", "en", "B1"], ["der Bahnhof", "ایستگاه قطار", "de", "A1"], ["nevertheless", "با این حال", "en", "B2"], ["gemütlich", "دنج و راحت", "de", "A2"], ["thorough", "دقیق و کامل", "en", "B2"]];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0, known = 0;
    const deck = document.createElement("div"), acts = document.createElement("div");
    deck.className = "flash-deck"; acts.className = "flash-acts";
    const yes = document.createElement("button"), no = document.createElement("button"), left = document.createElement("p");
    yes.type = no.type = "button"; yes.className = "flash-yes"; no.className = "flash-no"; yes.textContent = "بلد بودم"; no.textContent = "بلد نبودم"; left.className = "flash-left"; left.setAttribute("aria-live", "polite");
    acts.append(yes, left, no); box.append(deck, acts);
    const fill = () => {
      deck.innerHTML = "";
      if (at >= WORDS.length) {
        deck.innerHTML = `<div class="flash-end"><strong class="num">${num(known)} از ${num(WORDS.length)}</strong><p>${known > 4 ? "عالی! احتمالاً B2 به بالا هستی." : known > 2 ? "خوب است؛ حدود B1." : "از پایه شروع کنیم، زود راه می‌افتی."}</p><a class="btn btn-primary" href="#placement">تست کامل سطح</a><button type="button" class="btn btn-ghost">دوباره</button></div>`;
        $("button", deck).addEventListener("click", () => { at = known = 0; fill(); });
        acts.hidden = true;
        return;
      }
      acts.hidden = false;
      left.textContent = num(at + 1) + " از " + num(WORDS.length);
      for (let k = Math.min(2, WORDS.length - 1 - at); k >= 0; k--) {
        const [w, fa, lang, level] = WORDS[at + k], c = document.createElement("button");
        c.type = "button"; c.className = "flash-card"; c.style.setProperty("--k", k); c.dataset.tone = (at + k) % 3;
        c.innerHTML = `<span class="flash-in"><span class="flash-front"><i>${level}</i><b lang="${lang}" dir="ltr">${w}</b><small>بزن تا معنی را ببینی</small></span><span class="flash-back"><b>${fa}</b></span></span>`;
        if (k) { c.tabIndex = -1; c.setAttribute("aria-hidden", "true"); }
        c.addEventListener("click", () => c.classList.toggle("is-open"));
        deck.append(c);
      }
    };
    const answer = (ok) => {
      const c = deck.lastElementChild;
      if (ok) known++;
      at++;
      if (still || !c.animate) return fill();
      yes.disabled = no.disabled = true;
      c.animate([{ transform: "none" }, { transform: `translate(${ok ? 130 : -130}%, 10%) rotate(${ok ? 24 : -24}deg)` }], { duration: 420, easing: "cubic-bezier(.5,0,.8,.5)", fill: "forwards" }).onfinish = () => { yes.disabled = no.disabled = false; fill(); };
    };
    yes.addEventListener("click", () => answer(true));
    no.addEventListener("click", () => answer(false));
    fill();
  }

  if (document.documentElement.dataset.look === "1") globe();
  if (document.documentElement.dataset.look === "2") flashCards();
})();
