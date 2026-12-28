/* Tempo fitness demo: goal quiz, calorie calculator, weekly program, pricing, sign-up.
   Everything runs locally; nothing is sent anywhere. */
(function () {
  "use strict";

  /* ---------- Data ---------- */

  const PROGRAMS = [
    {
      id: "base",
      name: "پایه",
      tagline: "برای شروع دوباره یا اولین بار",
      summary: "سه جلسه‌ی کوتاه در هفته با حرکت‌های ساده، قدم‌زدن و تمرین تعادل. هدف این است که عادت بسازی، نه اینکه خسته شوی.",
      days: [
        { day: "شنبه", title: "تمام بدن، سبک", items: [["اسکوات با وزن بدن", "۳×۱۰"], ["شنا روی دیوار", "۳×۸"], ["پل باسن", "۳×۱۰"], ["تخته‌ی ساده", "۳×۲۰ ثانیه"]] },
        { day: "یکشنبه", title: "پیاده‌روی تند", type: "cardio", items: [["پیاده‌روی با سرعت قابل صحبت", "۳۰ دقیقه"], ["کشش پایان تمرین", "۵ دقیقه"]] },
        { day: "دوشنبه", title: "استراحت فعال", type: "mobility", items: [["حرکات تحرک مفاصل", "۱۰ دقیقه"]] },
        { day: "سه‌شنبه", title: "تمام بدن، سبک", items: [["لانج ایستاده", "۳×۸ هر پا"], ["پارویی با کش", "۳×۱۲"], ["پرندگان و سگ", "۳×۸"], ["دد باگ", "۳×۸"]] },
        { day: "چهارشنبه", title: "استراحت", items: [] },
        { day: "پنجشنبه", title: "ترکیبی", type: "cardio", items: [["دویدن و راه رفتن متناوب", "۲۰ دقیقه"], ["اسکوات", "۲×۱۰"], ["تخته‌ی ساده", "۲×۲۰ ثانیه"]] },
        { day: "جمعه", title: "استراحت و گزارش هفته", type: "rest", items: [["ثبت گزارش کوتاه برای مربی", "۵ دقیقه"]] },
      ],
    },
    {
      id: "strength",
      name: "قدرت",
      tagline: "برای ساخت قدرت و فرم بدن",
      summary: "چهار جلسه‌ی ساختارمند با اضافه‌بار تدریجی. هر هفته بار یا تکرارها را بر اساس ویدیوها و گزارش تو تنظیم می‌کنم.",
      days: [
        { day: "شنبه", title: "پایین‌تنه", items: [["اسکوات گابلت", "۴×۸"], ["رومانیایی ددلیفت", "۳×۱۰"], ["لانج معکوس", "۳×۱۰ هر پا"], ["ساق پا ایستاده", "۳×۱۵"]] },
        { day: "یکشنبه", title: "بالاتنه", items: [["پرس سینه با دمبل", "۴×۸"], ["زیربغل سیم‌کش", "۴×۱۰"], ["پرس سرشانه", "۳×۱۰"], ["جلو بازو و پشت بازو", "۲×۱۲"]] },
        { day: "دوشنبه", title: "استراحت", items: [] },
        { day: "سه‌شنبه", title: "پایین‌تنه", items: [["هیپ تراست", "۴×۱۰"], ["اسکوات بلغاری", "۳×۸ هر پا"], ["لگ کرل", "۳×۱۲"], ["پلانک جانبی", "۳×۳۰ ثانیه"]] },
        { day: "چهارشنبه", title: "بالاتنه", items: [["بارفیکس کمکی", "۴×۶"], ["پرس بالا سینه", "۳×۱۰"], ["پارویی تک‌دست", "۳×۱۰"], ["نشر جانب", "۳×۱۵"]] },
        { day: "پنجشنبه", title: "راه رفتن و تحرک", type: "mobility", items: [["پیاده‌روی", "۴۰ دقیقه"], ["تحرک لگن و شانه", "۱۰ دقیقه"]] },
        { day: "جمعه", title: "استراحت و گزارش هفته", type: "rest", items: [["ثبت وزنه‌ها و حال هفته", "۵ دقیقه"]] },
      ],
    },
    {
      id: "endurance",
      name: "استقامت",
      tagline: "برای دویدن و آمادگی قلبی",
      summary: "ترکیب دویدن آرام، تمرین تمپو و تقویت پایه. مناسب کسی که می‌خواهد ۵ یا ۱۰ کیلومتر را راحت‌تر بدود.",
      days: [
        { day: "شنبه", title: "دویدن آرام", type: "cardio", items: [["دویدن آرام", "۳۵ دقیقه"], ["حرکات تحرک مچ و لگن", "۱۰ دقیقه"]] },
        { day: "یکشنبه", title: "تقویت پایه", items: [["اسکوات تک‌پا به صندلی", "۳×۸"], ["پل باسن تک‌پا", "۳×۱۰"], ["ساق پا ایستاده", "۳×۱۵"], ["تخته‌ی ساده", "۳×۴۰ ثانیه"]] },
        { day: "دوشنبه", title: "تمپو", type: "cardio", items: [["گرم‌کردن", "۱۰ دقیقه"], ["دویدن در سرعت تمپو", "۲۰ دقیقه"], ["سرد‌کردن", "۱۰ دقیقه"]] },
        { day: "سه‌شنبه", title: "استراحت", items: [] },
        { day: "چهارشنبه", title: "تمرین تکراری", type: "cardio", items: [["۸۰۰ متر سریع", "۵ تکرار"], ["استراحت بین تکرارها", "۲ دقیقه"]] },
        { day: "پنجشنبه", title: "تقویت و کشش", type: "mobility", items: [["لانج و دد‌لیفت سبک", "۳×۱۰"], ["کشش پویا", "۱۰ دقیقه"]] },
        { day: "جمعه", title: "دویدن بلند", type: "cardio", items: [["دویدن طولانی آرام", "۵۰ تا ۷۰ دقیقه"]] },
      ],
    },
  ];

  const QUESTIONS = [
    {
      id: "goal",
      text: "الان بیشتر دنبال چه چیزی هستی؟",
      options: [
        { value: "habit", label: "عادت ورزش کردن بسازم", score: { base: 3 } },
        { value: "strong", label: "قوی‌تر شوم و فرم بدنم بهتر شود", score: { strength: 3 } },
        { value: "run", label: "بهتر بدوم و نفسم بالا بیاید", score: { endurance: 3 } },
      ],
    },
    {
      id: "experience",
      text: "تجربه‌ی تمرینت چقدر است؟",
      options: [
        { value: "none", label: "تازه شروع می‌کنم یا مدتی نبوده", score: { base: 2 } },
        { value: "some", label: "چند ماه منظم تمرین کرده‌ام", score: { strength: 1, endurance: 1 } },
        { value: "lots", label: "بیش از یک سال سابقه دارم", score: { strength: 2, endurance: 1 } },
      ],
    },
    {
      id: "days",
      text: "هفته‌ای چند روز می‌توانی تمرین کنی؟",
      options: [
        { value: "2-3", label: "دو تا سه روز", score: { base: 2 } },
        { value: "4", label: "چهار روز", score: { strength: 2, endurance: 1 } },
        { value: "5", label: "پنج روز یا بیشتر", score: { endurance: 2, strength: 1 } },
      ],
    },
    {
      id: "place",
      text: "بیشتر کجا تمرین می‌کنی؟",
      options: [
        { value: "home", label: "خانه، با وسایل کم", score: { base: 2, endurance: 1 } },
        { value: "gym", label: "باشگاه", score: { strength: 2 } },
        { value: "outdoor", label: "بیرون، پارک یا مسیر دو", score: { endurance: 2 } },
      ],
    },
  ];

  const PLANS = [
    {
      id: "start",
      name: "شروع",
      monthly: 1200000,
      blurb: "برای کسی که برنامه‌ی روشن می‌خواهد و خودش پیش می‌رود.",
      features: ["برنامه‌ی هفتگی مکتوب", "راهنمای ویدیویی حرکت‌ها", "یک بازنگری ماهانه"],
    },
    {
      id: "follow",
      name: "همراه",
      monthly: 2400000,
      blurb: "بازخورد هفتگی روی تمرین واقعی‌ات.",
      featured: true,
      features: ["همه‌ی موارد پلن شروع", "بازخورد هفتگی روی ویدیو", "راهنمای تغذیه‌ی ساده", "پاسخ به پیام در روزهای کاری"],
    },
    {
      id: "close",
      name: "نزدیک",
      monthly: 4200000,
      blurb: "همراهی نزدیک‌تر با تماس تصویری.",
      features: ["همه‌ی موارد پلن همراه", "دو تماس تصویری در ماه", "تنظیم برنامه‌ی سفر و هفته‌های شلوغ"],
    },
  ];

  const ACTIVITY = [
    { value: 1.2, label: "کم‌تحرک؛ بیشتر پشت میز یا نشسته" },
    { value: 1.375, label: "کمی فعال؛ ورزش سبک یک تا سه روز" },
    { value: 1.55, label: "نسبتاً فعال؛ ورزش سه تا پنج روز" },
    { value: 1.725, label: "خیلی فعال؛ تمرین شش تا هفت روز" },
  ];

  const GOALS = [
    { value: -400, label: "کاهش آرام وزن" },
    { value: 0, label: "حفظ وزن فعلی" },
    { value: 300, label: "افزایش آرام وزن و عضله" },
  ];

  const QUARTER_DISCOUNT = 0.15;

  /* ---------- Helpers ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const nf = new Intl.NumberFormat("fa-IR");
  const fmt = (n) => nf.format(n);
  const toman = (n) => `${fmt(Math.round(n))} تومان`;
  const programById = (id) => PROGRAMS.find((p) => p.id === id);
  const planById = (id) => PLANS.find((p) => p.id === id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function normalizeDigits(value) {
    return value
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/٫/g, ".")
      .replace(/[\s-]/g, "");
  }

  function setError(input, message) {
    const node = document.getElementById(input.id + "-error");
    if (node) node.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function fillSelect(select, items, valueKey, labelFn) {
    items.forEach((item) => {
      const o = el("option", null, labelFn(item));
      o.value = item[valueKey];
      select.append(o);
    });
  }

  function reducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- Quiz ---------- */

  const quiz = { index: 0, answers: [] };

  function renderQuestion() {
    const q = QUESTIONS[quiz.index];
    const stage = $("#quiz-stage");
    const group = el("fieldset", "quiz__fieldset");
    const legend = el("legend", "quiz__question", q.text);
    group.append(legend);

    q.options.forEach((opt, i) => {
      const id = `quiz-${q.id}-${i}`;
      const label = el("label", "quiz__option");
      label.htmlFor = id;
      const input = document.createElement("input");
      input.type = "radio";
      input.name = q.id;
      input.id = id;
      input.value = opt.value;
      input.checked = quiz.answers[quiz.index] === i;
      label.append(input, el("span", "quiz__option-text", opt.label));
      group.append(label);
    });

    stage.replaceChildren(group);
    $("#quiz-step").textContent = `سؤال ${fmt(quiz.index + 1)} از ${fmt(QUESTIONS.length)}`;
    $("#quiz-track").setAttribute("aria-valuenow", String(quiz.index + 1));
    $("#quiz-fill").style.width = ((quiz.index + 1) / QUESTIONS.length) * 100 + "%";
    $("#quiz-error").textContent = "";
    $("#quiz-prev").hidden = quiz.index === 0;
    $("#quiz-next").textContent = quiz.index === QUESTIONS.length - 1 ? "نمایش پیشنهاد" : "بعدی";
  }

  function recommend() {
    const totals = { base: 0, strength: 0, endurance: 0 };
    quiz.answers.forEach((choice, qi) => {
      const score = QUESTIONS[qi].options[choice].score;
      Object.keys(score).forEach((k) => (totals[k] += score[k]));
    });
    // Ties resolve toward the gentler program.
    const order = ["base", "endurance", "strength"];
    return order.reduce((best, id) => (totals[id] > totals[best] ? id : best), "base");
  }

  function showQuizResult() {
    const program = programById(recommend());
    const result = $("#quiz-result");
    result.replaceChildren();
    result.append(
      el("p", "quiz__result-label", "پیشنهاد اول"),
      el("h3", "quiz__result-title", `مسیر ${program.name}`),
      el("p", "quiz__result-tagline", program.tagline),
      el("p", null, program.summary)
    );

    const actions = el("div", "quiz__result-actions");
    const see = el("button", "btn btn--primary", "برنامه‌ی هفتگی این مسیر");
    see.type = "button";
    see.addEventListener("click", () => {
      selectProgram(program.id);
      $("#program").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    });
    const join = el("button", "btn btn--ghost-light", "ثبت‌نام با این مسیر");
    join.type = "button";
    join.addEventListener("click", () => {
      $("#join-program").value = program.id;
      $("#join").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    });
    const again = el("button", "btn btn--link", "پاسخ‌ها را از اول بده");
    again.type = "button";
    again.addEventListener("click", resetQuiz);
    actions.append(see, join, again);
    result.append(actions);

    $$(".route").forEach((r) => r.classList.toggle("is-match", r.dataset.route === program.id));
    $("#quiz-panel").hidden = true;
    result.hidden = false;
    result.focus({ preventScroll: true });
    window.reveal(result);
  }

  function resetQuiz() {
    quiz.index = 0;
    quiz.answers = [];
    $("#quiz-result").hidden = true;
    $$(".route").forEach((r) => r.classList.remove("is-match"));
    $("#quiz-panel").hidden = false;
    renderQuestion();
    $("#quiz-stage input").focus({ preventScroll: true });
    window.reveal($("#quiz-panel"));
  }

  function bindQuiz() {
    renderQuestion();
    $("#quiz-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const checked = $("#quiz-stage input:checked");
      if (!checked) {
        $("#quiz-error").textContent = "یک گزینه را انتخاب کن تا بتوانیم ادامه دهیم.";
        $("#quiz-stage input").focus();
        return;
      }
      const inputs = $$("#quiz-stage input");
      quiz.answers[quiz.index] = inputs.indexOf(checked);
      if (quiz.index < QUESTIONS.length - 1) {
        quiz.index++;
        renderQuestion();
        $("#quiz-stage input").focus({ preventScroll: true });
        window.reveal($("#quiz-panel"));
      } else {
        showQuizResult();
      }
    });
    $("#quiz-prev").addEventListener("click", () => {
      const checked = $("#quiz-stage input:checked");
      if (checked) quiz.answers[quiz.index] = $$("#quiz-stage input").indexOf(checked);
      quiz.index = Math.max(0, quiz.index - 1);
      renderQuestion();
      $("#quiz-stage input:checked, #quiz-stage input").focus({ preventScroll: true });
      window.reveal($("#quiz-panel"));
    });
  }

  /* ---------- Weekly program ---------- */

  const programState = { program: "base", day: 0 };

  const DAY_ICONS = {
    strength: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    cardio: '<path d="M3 12h4l2-5 4 10 2-5h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    mobility: '<circle cx="12" cy="5" r="2" fill="currentColor"/><path d="M5 10l7 2 7-2M12 12v4l-4 5M12 16l4 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    rest: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  };
  const DAY_TYPE_LABEL = { strength: "قدرتی", cardio: "هوازی", mobility: "تحرک و ریکاوری", rest: "استراحت" };

  function dayType(d) {
    return d.items.length ? d.type || "strength" : "rest";
  }

  function icon(type, size) {
    const s = size || 18;
    const span = el("span", "day-icon day-icon--" + type);
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = `<svg width="${s}" height="${s}" viewBox="0 0 24 24">${DAY_ICONS[type]}</svg>`;
    return span;
  }

  function renderProgramPicker() {
    const picker = $("#program-picker");
    picker.replaceChildren(
      ...PROGRAMS.map((p) => {
        const btn = el("button", "program-choice");
        btn.type = "button";
        btn.dataset.program = p.id;
        btn.setAttribute("aria-pressed", String(p.id === programState.program));
        btn.append(el("strong", null, p.name), el("span", null, p.tagline));
        btn.addEventListener("click", () => selectProgram(p.id));
        return btn;
      })
    );
  }

  function selectProgram(id) {
    programState.program = id;
    programState.day = 0;
    $$(".program-choice").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.program === id)));
    renderDayTabs();
    renderDayPanel();
  }

  function renderDayTabs() {
    const tabs = $("#day-tabs");
    const program = programById(programState.program);
    tabs.scrollLeft = 0;
    tabs.replaceChildren(
      ...program.days.map((d, i) => {
        const type = dayType(d);
        const tab = el("button", "day-tab day-tab--" + type);
        tab.append(icon(type), el("span", null, d.day));
        tab.title = DAY_TYPE_LABEL[type];
        tab.type = "button";
        tab.id = `day-tab-${i}`;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", "day-panel");
        tab.setAttribute("aria-selected", String(i === programState.day));
        tab.tabIndex = i === programState.day ? 0 : -1;
        tab.addEventListener("click", () => selectDay(i));
        return tab;
      })
    );
  }

  function selectDay(index, focus) {
    programState.day = index;
    $$(".day-tab").forEach((t, i) => {
      t.setAttribute("aria-selected", String(i === index));
      t.tabIndex = i === index ? 0 : -1;
    });
    const tab = $(`#day-tab-${index}`);
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
    renderDayPanel();
  }

  function renderDayPanel() {
    const program = programById(programState.program);
    const day = program.days[programState.day];
    const panel = $("#day-panel");
    panel.setAttribute("aria-labelledby", `day-tab-${programState.day}`);
    const type = dayType(day);
    const head = el("div", "day-panel__head");
    const titles = el("div");
    titles.append(el("p", "day-panel__kicker", `${day.day}، ${DAY_TYPE_LABEL[type]}`), el("h3", "day-panel__title", day.title));
    head.append(icon(type, 26), titles);
    if (day.items.length) head.append(el("span", "day-panel__count", `${fmt(day.items.length)} حرکت`));
    panel.replaceChildren(head);

    if (!day.items.length) {
      panel.append(el("p", "day-panel__rest", "امروز تمرین نداریم. خواب کافی و راه رفتن سبک بهترین کار است."));
      return;
    }
    const list = el("ol", "exercise-list");
    day.items.forEach(([name, volume]) => {
      const li = el("li", "exercise");
      li.append(el("span", "exercise__name", name), el("span", "exercise__volume", volume));
      list.append(li);
    });
    panel.append(list);
  }

  function bindDayTabKeys() {
    $("#day-tabs").addEventListener("keydown", (e) => {
      const count = programById(programState.program).days.length;
      let next = null;
      // The layout is RTL, so ArrowLeft moves to the next day.
      if (e.key === "ArrowLeft") next = (programState.day + 1) % count;
      else if (e.key === "ArrowRight") next = (programState.day - 1 + count) % count;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = count - 1;
      if (next === null) return;
      e.preventDefault();
      selectDay(next, true);
    });
  }

  /* ---------- Calculator ---------- */

  function validateNumber(input, min, max, label) {
    const raw = normalizeDigits(input.value);
    const value = Number(raw);
    if (!raw || Number.isNaN(value)) {
      setError(input, `${label} را به عدد وارد کن.`);
      return null;
    }
    if (value < min || value > max) {
      setError(input, `${label} باید بین ${fmt(min)} و ${fmt(max)} باشد.`);
      return null;
    }
    setError(input, "");
    return value;
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) return "کمتر از محدوده‌ی معمول";
    if (bmi < 25) return "در محدوده‌ی معمول";
    if (bmi < 30) return "بالاتر از محدوده‌ی معمول";
    return "خیلی بالاتر از محدوده‌ی معمول";
  }

  function computeCalc(form) {
    const age = validateNumber($("#calc-age"), 14, 90, "سن");
    const height = validateNumber($("#calc-height"), 120, 220, "قد");
    const weight = validateNumber($("#calc-weight"), 30, 250, "وزن");
    if (age === null || height === null || weight === null) {
      const firstBad = [$("#calc-age"), $("#calc-height"), $("#calc-weight")].find((i) => i.hasAttribute("aria-invalid"));
      if (firstBad) firstBad.focus();
      return null;
    }
    const sex = form.elements.sex.value;
    const activity = Number(form.elements.activity.value);
    const adjust = Number(form.elements.goal.value);

    return calcNumbers(sex, age, height, weight, activity, adjust);
  }

  const SAMPLE = { sex: "female", age: 30, height: 165, weight: 62, activity: 1.375, adjust: 0 };

  function calcNumbers(sex, age, height, weight, activity, adjust) {
    // Mifflin-St Jeor
    const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
    const maintenance = bmr * activity;
    const target = Math.max(maintenance + adjust, sex === "male" ? 1500 : 1200);
    const bmi = weight / Math.pow(height / 100, 2);
    // Simple macro split: protein 1.6 g/kg, fat 28% of energy, the rest carbohydrate.
    const protein = Math.round(weight * 1.6);
    const fat = Math.round((target * 0.28) / 9);
    const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
    return { bmr, maintenance, target, bmi, adjust, protein, fat, carbs };
  }

  function showCalcResult(r, sample) {
    const box = $("#calc-result");
    box.classList.toggle("is-sample", !!sample);
    box.replaceChildren();

    const head = el("div", "calc__head");
    head.append(el("p", "calc__label", "تخمین انرژی هدف"));
    if (sample) head.append(el("span", "calc__badge", "نمونه"));
    box.append(head);

    const main = el("p", "calc__big");
    main.append(el("span", "calc__num", fmt(Math.round(r.target / 10) * 10)), " کیلوکالری در روز");
    box.append(main);

    // macros
    const kcal = { p: r.protein * 4, f: r.fat * 9, c: r.carbs * 4 };
    const sum = kcal.p + kcal.f + kcal.c || 1;
    const bar = el("div", "macro-bar");
    bar.setAttribute("aria-hidden", "true");
    [["p", "protein"], ["c", "carbs"], ["f", "fat"]].forEach(([k, cls]) => {
      const seg = el("span", "macro-bar__seg macro-bar__seg--" + cls);
      seg.style.flexGrow = String(kcal[k] / sum);
      bar.append(seg);
    });
    const macros = el("ul", "macros");
    [["protein", "پروتئین", r.protein], ["carbs", "کربوهیدرات", r.carbs], ["fat", "چربی", r.fat]].forEach(([cls, label, g]) => {
      const li = el("li", "macro macro--" + cls);
      li.append(el("span", "macro__label", label), el("strong", "macro__value", `${fmt(g)} گرم`));
      macros.append(li);
    });
    box.append(bar, macros);

    // BMI scale 15..35
    const bmiBox = el("div", "bmi");
    const bmiHead = el("p", "bmi__head");
    bmiHead.append(el("span", null, "شاخص توده بدنی"), el("strong", null, `${fmt(Math.round(r.bmi * 10) / 10)}، ${bmiCategory(r.bmi)}`));
    const scale = el("div", "bmi__scale");
    scale.setAttribute("aria-hidden", "true");
    const marker = el("span", "bmi__marker");
    const pos = Math.min(100, Math.max(0, ((r.bmi - 15) / 20) * 100));
    marker.style.insetInlineStart = pos + "%";
    scale.append(marker);
    const ticks = el("div", "bmi__ticks");
    ticks.setAttribute("aria-hidden", "true");
    ["۱۸٫۵", "۲۵", "۳۰"].forEach((t) => ticks.append(el("span", null, t)));
    bmiBox.append(bmiHead, scale, ticks);
    box.append(bmiBox);

    const rows = el("dl", "calc__rows");
    [
      ["متابولیسم پایه", `${fmt(Math.round(r.bmr))} کیلوکالری`],
      ["نگهداری وزن فعلی", `${fmt(Math.round(r.maintenance / 10) * 10)} کیلوکالری`],
    ].forEach(([k, v]) => {
      const row = el("div");
      row.append(el("dt", null, k), el("dd", null, v));
      rows.append(row);
    });
    box.append(rows);
    box.append(el("p", "note", sample
      ? "این یک نمونه برای زن ۳۰ ساله با قد ۱۶۵ و وزن ۶۲ کیلوگرم است. عددهای خودت را وارد کن تا نتیجهٔ تو اینجا بنشیند."
      : "تخمین است و ممکن است با نیاز واقعی بدنت چند صد کیلوکالری فاصله داشته باشد. ۲ تا ۳ هفته وزن را پیگیری کن و عدد را اصلاح کن."));
  }

  function bindCalc() {
    const form = $("#calc-form");
    fillSelect(form.elements.activity, ACTIVITY, "value", (a) => a.label);
    fillSelect(form.elements.goal, GOALS, "value", (g) => g.label);
    form.elements.activity.value = "1.375";
    form.elements.goal.value = "0";
    showCalcResult(calcNumbers(SAMPLE.sex, SAMPLE.age, SAMPLE.height, SAMPLE.weight, SAMPLE.activity, SAMPLE.adjust), true);

    let calculated = false;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = computeCalc(form);
      if (result) { showCalcResult(result); calculated = true; }
    });
    // Once a result is shown, changing activity, goal or sex updates it right away.
    form.addEventListener("change", (e) => {
      if (!calculated || !e.target.matches("select, input[type=radio]")) return;
      const result = computeCalc(form);
      if (result) showCalcResult(result);
    });
    ["calc-age", "calc-height", "calc-weight"].forEach((id) => {
      $("#" + id).addEventListener("input", (e) => setError(e.target, ""));
    });
  }

  /* ---------- Pricing ---------- */

  function currentPeriod() {
    return $("input[name='period']:checked").value;
  }

  function planPrice(plan, period) {
    return period === "quarter" ? plan.monthly * (1 - QUARTER_DISCOUNT) : plan.monthly;
  }

  function renderPlans() {
    const period = currentPeriod();
    const list = $("#plan-list");
    list.replaceChildren(
      ...PLANS.map((plan) => {
        const card = el("li", "plan" + (plan.featured ? " plan--featured" : ""));
        if (plan.featured) card.append(el("span", "plan__ribbon", "محبوب"));
        const price = el("p", "plan__price");
        price.append(el("strong", "plan__amount", fmt(Math.round(planPrice(plan, period) / 1000) * 1000)), el("span", "plan__unit", "تومان در ماه"));

        const note = el("p", "plan__note");
        if (period === "quarter") {
          const total = planPrice(plan, period) * 3;
          note.textContent = `پرداخت یک‌جا: ${toman(Math.round(total / 1000) * 1000)}`;
        } else {
          note.textContent = "پرداخت ماه‌به‌ماه";
        }

        const features = el("ul", "plan__features");
        plan.features.forEach((f) => features.append(el("li", null, f)));

        const choose = el("button", "btn " + (plan.featured ? "btn--primary" : "btn--outline"), "انتخاب این پلن");
        choose.type = "button";
        choose.setAttribute("aria-label", `انتخاب پلن ${plan.name}`);
        choose.addEventListener("click", () => {
          $("#join-plan").value = plan.id;
          $("#join-period").value = period;
          $("#join").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
          $("#join-name").focus({ preventScroll: true });
        });

        const priceBox = el("div", "plan__pricebox");
        priceBox.append(price, note);
        card.append(el("h3", "plan__name", plan.name), el("p", "plan__blurb", plan.blurb), priceBox, features, choose);
        return card;
      })
    );
    $("#plan-status").textContent = period === "quarter" ? "قیمت‌ها برای پرداخت سه‌ماهه نمایش داده شد." : "قیمت‌ها برای پرداخت ماهانه نمایش داده شد.";
  }

  function bindPricing() {
    renderPlans();
    $$("input[name='period']").forEach((i) => i.addEventListener("change", () => {
      $("#join-period").value = currentPeriod();
      renderPlans();
    }));
  }

  /* ---------- Sign-up ---------- */

  function bindJoin() {
    fillSelect($("#join-program"), PROGRAMS, "id", (p) => `مسیر ${p.name}`);
    fillSelect($("#join-plan"), PLANS, "id", (p) => `پلن ${p.name}`);
    $("#join-plan").value = "follow";

    const form = $("#join-form");
    const name = $("#join-name");
    const mobile = $("#join-mobile");
    name.addEventListener("input", () => setError(name, ""));
    mobile.addEventListener("input", () => setError(mobile, ""));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let first = null;

      const nameValue = name.value.trim();
      const nameOk = nameValue.length >= 5 && nameValue.includes(" ");
      setError(name, nameOk ? "" : "نام و نام خانوادگی را کامل بنویس.");
      if (!nameOk) first = name;

      const phone = normalizeDigits(mobile.value);
      const phoneOk = /^09\d{9}$/.test(phone);
      setError(mobile, phoneOk ? "" : "شماره‌ی موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
      if (!phoneOk && !first) first = mobile;

      if (first) {
        first.focus();
        return;
      }

      const program = programById($("#join-program").value);
      const plan = planById($("#join-plan").value);
      const period = $("#join-period").value;
      const price = Math.round(planPrice(plan, period) / 1000) * 1000;

      const success = $("#join-success");
      success.replaceChildren(
        el("h3", "join__success-title", "درخواست نمایشی ثبت شد"),
        el("p", null, `${nameValue}، برای مسیر ${program.name} و پلن ${plan.name} (${period === "quarter" ? "سه‌ماهه" : "ماهانه"}، ${toman(price)} در ماه) با تو تماس می‌گیرم.`),
        el("p", "note", "این نمونه است و هیچ اطلاعاتی ارسال یا ذخیره نشد.")
      );
      const again = el("button", "btn btn--dark", "ثبت درخواست دیگر");
      again.type = "button";
      again.addEventListener("click", () => {
        form.reset();
        $("#join-plan").value = "follow";
        success.hidden = true;
        form.hidden = false;
        name.focus();
      });
      success.append(again);

      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      window.reveal(success);
      if (window.toast) window.toast("درخواست نمایشی ثبت شد");
    });
  }

  /* ---------- Init ---------- */

/* ---------- Look 1: a barbell in 3D, the visitor loads the plates ---------- */

  function barbell() {
    const box = $("#gym"), load = $("#load"), side = Math.PI / 2;
    const KINDS = { 20: { r: 1.42, w: 0.3, color: "#1d0d16", ring: "#ff5a3c" }, 10: { r: 1.12, w: 0.24, color: "#ffc93c", ring: "#7a3b00" }, 5: { r: 0.84, w: 0.18, color: "#fff4ec", ring: "#c02a16" } };
    const bar = { at: [0, 0, 0], turn: [0, 0, 0] }, plates = [];
    const parts = [
      { in: bar, lathe: [[0.075, -3.9], [0.075, 3.9]], turn: [0, 0, side], color: "#f4e6df", metal: 0.95, rough: 0.25 },
      { in: bar, lathe: [[0.13, 0], [0.15, 0.03], [0.15, 1.75], [0.12, 1.8], [0, 1.8]], at: [-2, 0, 0], turn: [0, 0, side], color: "#ffd9cf", metal: 0.9, rough: 0.2 },
      { in: bar, lathe: [[0.13, 0], [0.15, 0.03], [0.15, 1.75], [0.12, 1.8], [0, 1.8]], at: [2, 0, 0], turn: [0, 0, -side], color: "#ffd9cf", metal: 0.9, rough: 0.2 },
      { in: bar, lathe: [[0, -0.05], [0.26, -0.05], [0.28, 0], [0.26, 0.05], [0, 0.05]], at: [-1.98, 0, 0], turn: [0, 0, side], color: "#f4e6df", metal: 0.95, rough: 0.2 },
      { in: bar, lathe: [[0, -0.05], [0.26, -0.05], [0.28, 0], [0.26, 0.05], [0, 0.05]], at: [1.98, 0, 0], turn: [0, 0, side], color: "#f4e6df", metal: 0.95, rough: 0.2 },
    ];
    const ORDER = [20, 20, 10, 10, 5, 5];
    ORDER.forEach((kg) => {
      const k = KINDS[kg], w = k.w / 2;
      const shape = [[0.16, -w], [k.r * 0.3, -w], [k.r * 0.34, -w * 0.45], [k.r * 0.74, -w * 0.45], [k.r * 0.8, -w], [k.r - 0.05, -w], [k.r, -w + 0.05], [k.r, w - 0.05], [k.r - 0.05, w], [k.r * 0.8, w], [k.r * 0.74, w * 0.45], [k.r * 0.34, w * 0.45], [k.r * 0.3, w], [0.16, w]];
      const ring = [[k.r * 0.56, w * 0.47], [k.r * 0.68, w * 0.47]], back = [[k.r * 0.68, -w * 0.47], [k.r * 0.56, -w * 0.47]];
      const plate = { kg, x: 9, on: false, both: [] };
      [-1, 1].forEach((dir) => {
        const group = { in: bar, at: [9 * dir, 0, 0], turn: [0, 0, side], dir };
        [{ lathe: shape, color: k.color, rough: 0.42 }, { lathe: ring, color: k.ring, rough: 0.6 }, { lathe: back, color: k.ring, rough: 0.6 }].forEach((p) => { const part = { in: group, ...p }; plate.both.push(part); parts.push(part); });
        (plate.groups = plate.groups || []).push(group);
      });
      plates.push(plate);
    });
    let kg = 60, kick = 0;
    const stage = window.solid(box, {
      parts, eye: [0, 1.1, 9], look: [0, 0, 0], sky: "#ffd2c4", floor: "#c02a16", key: "#fff1e6", shadows: [[0, -1.75, 0, 4.6, 0.32]],
      fit(s, w, h) { const wide = w / h > 1.1; s.zoom = wide ? 2.4 : 1.06; s.shift = wide ? [-0.34, -0.06] : [-0.05, -0.24]; },
      frame(t, s) {
        kick *= 0.9;
        bar.turn = [0, -0.62 + Math.sin(t * 0.35) * 0.16 + s.x * 0.45 + (s.spin || 0) * 0.6, -0.1 + Math.sin(t * 0.7) * 0.025];
        bar.at = [0, Math.sin(t * 0.9) * 0.09 + kick * 0.5, 0];
        let x = 2.03;
        plates.forEach((p) => {
          const half = KINDS[p.kg].w / 2, goal = p.on ? x + half : 8.5;
          if (p.on) x += half * 2 + 0.03;
          p.x += (goal - p.x) * (s.still ? 1 : 0.11);
          p.groups.forEach((g) => { g.at = [p.x * g.dir, 0, 0]; g.size = p.x > 7.5 ? 0.001 : 1; });
        });
        s.eye = [s.x * 0.8, 1.1 - s.y * 0.8, 9];
      },
    });
    const less = el("button", null, "−"), more = el("button", null, "+"), out = el("p", "load__kg");
    less.type = more.type = "button"; less.setAttribute("aria-label", "سبک‌تر"); more.setAttribute("aria-label", "سنگین‌تر"); out.setAttribute("aria-live", "polite");
    const set = (next) => {
      kg = Math.max(20, Math.min(140, next));
      let left = (kg - 20) / 2;
      plates.forEach((p) => { p.on = left >= p.kg; if (p.on) left -= p.kg; });
      out.innerHTML = `<strong>${fmt(kg)}</strong> کیلو<span>${kg < 50 ? "گرم کردن" : kg < 100 ? "ست اصلی" : "رکورد شخصی"}</span>`;
      less.disabled = kg === 20; more.disabled = kg === 140; kick = 0.25;
      if (stage && stage.still) stage.draw();
    };
    // Every reachable weight is one that the plates can really make.
    const STEPS = [20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140];
    const move = (d) => set(STEPS[Math.max(0, Math.min(STEPS.length - 1, STEPS.indexOf(kg) + d))]);
    less.addEventListener("click", () => { clearInterval(tour); move(-1); });
    more.addEventListener("click", () => { clearInterval(tour); move(1); });
    load.append(more, out, less);
    let dir = 1;
    const tour = reducedMotion() ? 0 : setInterval(() => { if (document.hidden || scrollY > innerHeight / 2) return; if (kg >= 120) dir = -1; if (kg <= 40) dir = 1; move(dir); }, 2100);
    set(60);
  }

  /* ---------- Look 2: a working interval timer in the opening ---------- */

  function intervalTimer() {
    const box = $("#timer"), art = "../../demos/photo/fitness-";
    const MOVES = [["گرم کردن", "3"], ["دویدن درجا", "hero"], ["دمبل", "2"], ["کشش", "hero"]];
    const WORK = 40, REST = 15, ROUND = 2 * Math.PI * 88;
    box.innerHTML = `<div class="timer__ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="timer__fill" cx="100" cy="100" r="88" stroke-dasharray="${ROUND}"/></svg><img class="timer__art" src="${art}3-800.webp" width="480" height="480" alt=""></div>
      <div class="timer__face"><p class="timer__phase" id="timer-phase"></p><p class="timer__time" id="timer-time"></p></div>
      <div class="timer__acts"><button type="button" class="btn btn--primary" id="timer-go">شروع</button><button type="button" class="btn btn--outline" id="timer-next">حرکت بعد</button></div>
      <ol class="timer__moves">${MOVES.map(([n]) => `<li>${n}</li>`).join("")}</ol>`;
    const fill = $(".timer__fill", box), img = $(".timer__art", box), go = $("#timer-go"), phase = $("#timer-phase"), time = $("#timer-time"), items = [...box.querySelectorAll("li")];
    let move = 0, rest = false, left = WORK, run = false, last = 0;
    const paint = () => {
      const all = rest ? REST : WORK, sec = Math.ceil(left);
      fill.style.strokeDashoffset = ROUND * (1 - left / all);
      time.textContent = "۰۰:" + fmt(sec).padStart(2, "۰");
      phase.textContent = rest ? "استراحت" : MOVES[move][0];
      box.classList.toggle("is-rest", rest); box.classList.toggle("is-on", run);
      items.forEach((li, i) => li.setAttribute("aria-current", String(i === move)));
    };
    const to = (i) => { move = i % MOVES.length; rest = false; left = WORK; img.src = art + MOVES[move][1] + "-800.webp"; paint(); };
    const tick = (now) => {
      if (!run) return;
      left -= Math.min(0.5, (now - last) / 1000); last = now;
      if (left <= 0) { if (rest) to(move + 1); else { rest = true; left = REST; } }
      paint(); requestAnimationFrame(tick);
    };
    go.addEventListener("click", () => { run = !run; go.textContent = run ? "مکث" : "ادامه"; last = performance.now(); paint(); if (run) requestAnimationFrame(tick); });
    $("#timer-next").addEventListener("click", () => to(move + 1));
    paint();
  }

  /* ---------- Look 3: the headline runs in two directions while the page scrolls ---------- */

  function runningTitle() {
    const hero = $(".hero");
    if (reducedMotion()) return;
    let asked = false;
    addEventListener("scroll", () => { if (!asked && scrollY < innerHeight * 1.2) { asked = true; requestAnimationFrame(() => { asked = false; hero.style.setProperty("--run", (scrollY / innerHeight).toFixed(3)); }); } }, { passive: true });
  }

  function init() {
    bindQuiz();
    renderProgramPicker();
    renderDayTabs();
    renderDayPanel();
    bindDayTabKeys();
    bindCalc();
    bindPricing();
    bindJoin();
    ({ 1: barbell, 2: intervalTimer, 3: runningTitle })[document.documentElement.dataset.look || 1]();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
