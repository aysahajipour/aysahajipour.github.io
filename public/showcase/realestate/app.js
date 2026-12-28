/* بام‌نگار: demo behaviour
   Data first (plain array), then helpers, art, filters, favorites, dialog, calculator.
   Prices: `price` is in billion toman (for rentals it is the deposit), `rent` is monthly rent in million toman. */

const LISTINGS = [
  {
    id: "l-niavaran",
    deal: "buy",
    type: "villa",
    title: "ویلای دوبلکس با نمای تراورتن و استخر آینه‌ای",
    hood: "نیاوران",
    addr: "خیابان باغ‌فردوس، کوچه‌ی چهارم",
    price: 98,
    area: 620,
    rooms: 5,
    built: 1401,
    parking: 4,
    extra: [["مساحت زمین", "۹۰۰ متر"], ["سند", "تک‌برگ، شش‌دانگ"]],
    features: ["استخر آینه‌ای", "آسانسور خصوصی", "سیستم هوشمند ساختمان", "شومینه‌ی گازی", "حیاط با درختان کهن", "منظره‌ی برج میلاد و البرز"],
    sky: "dusk",
    photo: "../../demos/photo/realestate-hero.webp",
    alt: "عکس ویلای مدرن با دیوارهای شیشه‌ای و استخر بی‌انتها در غروب"
  },
  {
    id: "l-zaferan",
    deal: "buy",
    type: "villa",
    title: "خانه‌ی سنگی با تراس شیشه‌ای و استخر بی‌انتها",
    hood: "زعفرانیه",
    addr: "بلوار مقدس اردبیلی، بن‌بست نیلوفر",
    price: 112,
    area: 740,
    rooms: 5,
    built: 1402,
    parking: 5,
    extra: [["مساحت زمین", "۱٬۱۰۰ متر"], ["سند", "تک‌برگ، شش‌دانگ"]],
    features: ["استخر بی‌انتها", "تراس شیشه‌ای رو به شهر", "سینمای خانگی", "سونا و جکوزی", "پارکینگ سرپوشیده", "نورپردازی باغ"],
    sky: "night",
    photo: "../../demos/photo/realestate-3.webp",
    alt: "عکس ساختمان آپارتمانی با بالکن و درختان در غروب"
  },
  {
    id: "l-nowshahr",
    deal: "buy",
    type: "villa",
    title: "ویلای ساحلی سنگ و چوب با درختان زیتون",
    hood: "نوشهر",
    addr: "جاده‌ی ساحلی، کیلومتر ۴، شهرک ساحلی نیلگون",
    price: 46,
    area: 380,
    rooms: 4,
    built: 1400,
    parking: 2,
    extra: [["مساحت زمین", "۷۰۰ متر"], ["فاصله تا دریا", "۱۵۰ متر"]],
    features: ["استخر بی‌انتها رو به دریا", "نشیمن چوبی با سقف بلند", "باغچه‌ی زیتون", "آلاچیق و باربیکیو", "سند تک‌برگ"],
    sky: "night",
    photo: "../../demos/photo/realestate-2.webp",
    alt: "عکس نشیمن روشن با پنجره‌های بلند رو به شهر در نور غروب"
  },
  {
    id: "l-zaferan-apt",
    deal: "buy",
    type: "apartment",
    title: "آپارتمان ۱۸۰ متری در برج‌باغ، طبقه‌ی دهم",
    hood: "زعفرانیه",
    addr: "خیابان شهید دادمان، برج‌باغ سرو",
    price: 52,
    area: 180,
    rooms: 3,
    built: 1402,
    parking: 2,
    extra: [["طبقه", "دهم از ۱۴"], ["سند", "تک‌برگ"]],
    features: ["آسانسور اختصاصی", "لابی با نگهبان ۲۴ ساعته", "باشگاه و استخر مشترک", "انباری ۶ متری", "کابینت و کف‌پوش وارداتی"],
    sky: "dusk"
  },
  {
    id: "l-vanak-apt",
    deal: "buy",
    type: "apartment",
    title: "دو‌خوابه‌ی نوساز رو به پارک ملت",
    hood: "ونک",
    addr: "ونک‌پارک، خیابان ملاصدرا",
    price: 21,
    area: 95,
    rooms: 2,
    built: 1403,
    parking: 1,
    extra: [["طبقه", "ششم از ۸"], ["سند", "تک‌برگ"]],
    features: ["تراس ۱۰ متری", "آشپزخانه‌ی اپن", "پکیج و رادیاتور", "درب ضدسرقت", "نزدیک ایستگاه مترو"],
    sky: "day"
  },
  {
    id: "l-pasdaran-apt",
    deal: "buy",
    type: "apartment",
    title: "سه‌خوابه‌ی بازسازی‌شده، نور جنوبی",
    hood: "پاسداران",
    addr: "پاسداران، خیابان گلستان پنجم",
    price: 29.5,
    area: 140,
    rooms: 3,
    built: 1394,
    parking: 1,
    extra: [["طبقه", "سوم از ۵"], ["سند", "تک‌برگ"]],
    features: ["بازسازی کامل ۱۴۰۲", "کف سرامیک و کابینت ام‌دی‌اف", "نمای رومی", "انباری", "حیاط مشاعی"],
    sky: "day"
  },
  {
    id: "l-elahiyeh-pent",
    deal: "buy",
    type: "apartment",
    title: "پنت‌هاوس ۲۴۰ متری با تراس و جکوزی",
    hood: "الهیه",
    addr: "الهیه، خیابان دکتر شریعتی غربی",
    price: 86,
    area: 240,
    rooms: 4,
    built: 1401,
    parking: 3,
    extra: [["تراس", "۹۰ متر"], ["سند", "تک‌برگ"]],
    features: ["جکوزی روی تراس", "دو نشیمن مجزا", "آسانسور به واحد", "اتاق خواب مستر با کمد دیواری", "منظره‌ی کوه"],
    sky: "dawn"
  },
  {
    id: "l-lavasan-villa",
    deal: "buy",
    type: "villa",
    title: "باغ‌ویلای ۱٬۲۰۰ متری با چشمه‌ی دائمی",
    hood: "لواسان",
    addr: "لواسان بزرگ، جاده‌ی امامزاده‌ی هاشم",
    price: 64,
    area: 320,
    rooms: 4,
    built: 1398,
    parking: 3,
    extra: [["مساحت زمین", "۱٬۲۰۰ متر"], ["آب", "چشمه و چاه ثبت‌شده"]],
    features: ["درختان میوه‌ی بالغ", "استخر روباز", "شومینه‌ی هیزمی", "اتاق نگهبانی", "جاده‌ی آسفالت تا درب"],
    sky: "dawn"
  },
  {
    id: "l-vanak-office",
    deal: "buy",
    type: "office",
    title: "دفتر کار ۱۱۰ متری در برج اداری",
    hood: "ونک",
    addr: "میدان ونک، برج آسمان، طبقه‌ی نهم",
    price: 33,
    area: 110,
    rooms: 3,
    built: 1400,
    parking: 2,
    extra: [["کاربری", "اداری"], ["سند", "تک‌برگ"]],
    features: ["پارتیشن شیشه‌ای", "اتاق جلسات", "سیستم تهویه‌ی مرکزی", "لابی و پذیرش", "اینترنت فیبر نوری"],
    sky: "day"
  },
  {
    id: "l-lavasan-land",
    deal: "buy",
    type: "land",
    title: "زمین باغی ۸۰۰ متری با سند تک‌برگ",
    hood: "لواسان",
    addr: "لواسان کوچک، دامنه‌ی کوه",
    price: 38,
    area: 800,
    rooms: 0,
    built: null,
    parking: 0,
    extra: [["کاربری", "باغ مسکونی"], ["بر زمین", "۲۲ متر"]],
    features: ["انشعاب آب و برق", "دسترسی با جاده‌ی آسفالت", "امکان ساخت ۲۰۰ متر بنا", "شیب ملایم رو به جنوب"],
    sky: "dawn"
  },
  {
    id: "l-nowshahr-land",
    deal: "buy",
    type: "land",
    title: "زمین ۴۵۰ متری، فاز دو شهرک ساحلی",
    hood: "نوشهر",
    addr: "نوشهر، جاده‌ی کلارآباد",
    price: 17,
    area: 450,
    rooms: 0,
    built: null,
    parking: 0,
    extra: [["کاربری", "مسکونی"], ["فاصله تا دریا", "۴۰۰ متر"]],
    features: ["شهرک نگهبانی‌دار", "خیابان‌کشی و جدول‌گذاری", "گاز و برق", "پروانه‌ی ساخت صادرشده"],
    sky: "day"
  },
  {
    id: "l-pasdaran-office-rent",
    deal: "rent",
    type: "office",
    title: "دفتر کار ۸۵ متری، تمام‌شده و آماده‌ی استقرار",
    hood: "پاسداران",
    addr: "پاسداران، بالاتر از میدان صدف",
    price: 4,
    rent: 120,
    area: 85,
    rooms: 2,
    built: 1399,
    parking: 1,
    extra: [["کاربری", "اداری"], ["مدت قرارداد", "یک‌ساله"]],
    features: ["تأسیسات کامل", "اتاق مدیریت مجزا", "آبدارخانه", "نشانی ثبتی قابل استفاده"],
    sky: "day"
  },
  {
    id: "l-zaferan-rent",
    deal: "rent",
    type: "apartment",
    title: "آپارتمان لوکس ۱۳۰ متری با مبلمان",
    hood: "زعفرانیه",
    addr: "زعفرانیه، خیابان شهید بهشتی‌نیا",
    price: 8,
    rent: 150,
    area: 130,
    rooms: 2,
    built: 1401,
    parking: 2,
    extra: [["طبقه", "هفتم از ۹"], ["مدت قرارداد", "یک‌ساله"]],
    features: ["مبله‌ی کامل", "استخر و سونای مشترک", "نگهبان ۲۴ ساعته", "نورگیر شرقی و غربی"],
    sky: "dusk"
  },
  {
    id: "l-vanak-rent",
    deal: "rent",
    type: "apartment",
    title: "دو‌خوابه‌ی آفتاب‌گیر نزدیک مترو",
    hood: "ونک",
    addr: "ونک، خیابان شهید خدامی",
    price: 5,
    rent: 60,
    area: 95,
    rooms: 2,
    built: 1397,
    parking: 1,
    extra: [["طبقه", "چهارم از ۵"], ["مدت قرارداد", "یک‌ساله"]],
    features: ["آشپزخانه‌ی اپن", "کمد دیواری", "انباری", "نزدیک ایستگاه مترو"],
    sky: "night"
  },
  {
    id: "l-pasdaran-rent",
    deal: "rent",
    type: "apartment",
    title: "تک‌خوابه‌ی ۶۲ متری برای زوج جوان",
    hood: "پاسداران",
    addr: "پاسداران، خیابان بوستان نهم",
    price: 2.5,
    rent: 35,
    area: 62,
    rooms: 1,
    built: 1396,
    parking: 1,
    extra: [["طبقه", "دوم از ۴"], ["مدت قرارداد", "یک‌ساله"]],
    features: ["کف پارکت", "پکیج جدید", "درب ضدسرقت", "نزدیک پارک و کافه"],
    sky: "dawn"
  },
  {
    id: "l-lavasan-rent",
    deal: "rent",
    type: "villa",
    title: "ویلای چهارخوابه‌ی باغ‌دار برای اجاره‌ی بلندمدت",
    hood: "لواسان",
    addr: "لواسان بزرگ، کوچه‌ی بهار",
    price: 12,
    rent: 250,
    area: 350,
    rooms: 4,
    built: 1399,
    parking: 3,
    extra: [["مساحت زمین", "۶۰۰ متر"], ["مدت قرارداد", "یک‌ساله"]],
    features: ["حیاط و آلاچیق", "شومینه", "پارکینگ سرپوشیده", "گاز شهری"],
    sky: "dusk"
  }
];

const TYPE_LABEL = {
  apartment: "آپارتمان",
  villa: "ویلا و باغ",
  office: "دفتر کار",
  land: "زمین"
};

const DEAL_LABEL = { buy: "فروش", rent: "رهن و اجاره" };

/* hero dial: slide index to listing id */
const HERO_IDS = ["l-niavaran", "l-zaferan", "l-nowshahr"];

const STORE_KEY = "bamnegar:favs:v1";

/* ---------- helpers ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const nf0 = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 });

const byId = (id) => LISTINGS.find((l) => l.id === id);

function toLatinDigits(value) {
  return String(value)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[٬,،\s]/g, "")
    .replace(/٫/g, ".");
}

function billions(n) {
  return nf1.format(n) + " میلیارد تومان";
}

function millions(n) {
  return nf0.format(Math.round(n)) + " میلیون تومان";
}

/* money in million toman, shown in the friendliest unit */
function money(m) {
  if (m >= 1000) return nf2.format(m / 1000) + " میلیارد تومان";
  return nf1.format(m) + " میلیون تومان";
}

function priceParts(l) {
  if (l.deal === "rent") {
    return {
      label: "رهن",
      main: nf1.format(l.price),
      unit: "میلیارد تومان",
      sub: "اجاره‌ی ماهانه " + millions(l.rent)
    };
  }
  return {
    label: "قیمت کل",
    main: nf1.format(l.price),
    unit: "میلیارد تومان",
    sub: "متری " + millions((l.price * 1000) / l.area)
  };
}

function priceText(l) {
  const p = priceParts(l);
  return l.deal === "rent"
    ? "رهن " + billions(l.price) + "، اجاره‌ی ماهانه " + millions(l.rent)
    : billions(l.price) + " (" + p.sub + ")";
}

function esc(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- favorites (localStorage may be blocked) ---------- */

function loadFavs() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list.filter((id) => byId(id)) : []);
  } catch (err) {
    return new Set();
  }
}

function saveFavs() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(Array.from(favs)));
  } catch (err) {
    /* private mode or blocked storage: favorites live for this visit only */
  }
}

const favs = loadFavs();

/* ---------- painted photos: a few illustrations, each listing gets its own crop ---------- */

const IMG = {
  villa: "../../demos/photo/realestate-hero.webp",
  block: "../../demos/photo/realestate-3.webp",
  room: "../../demos/photo/realestate-2.webp",
  living: "../../demos/photo/interior-hero.webp",
  kitchen: "../../demos/photo/interior-3.webp",
  office: "../../demos/photo/law-2.webp"
};
const IMG_W = { villa: 1600, living: 1600 };

/* [image, object-position, zoom, optional filter] */
const CROPS = {
  "l-niavaran": ["villa", "12% 50%", 1],
  "l-zaferan": ["block", "60% 50%", 1],
  "l-nowshahr": ["room", "50% 60%", 1],
  "l-zaferan-apt": ["kitchen", "70% 55%", 1.15],
  "l-vanak-apt": ["block", "55% 100%", 1.6, "brightness(1.08) saturate(.95)"],
  "l-pasdaran-apt": ["living", "22% 62%", 1.1],
  "l-elahiyeh-pent": ["room", "20% 75%", 1.6],
  "l-lavasan-villa": ["villa", "4% 18%", 1.5, "hue-rotate(-8deg) saturate(1.05)"],
  "l-vanak-office": ["office", "45% 55%", 1],
  "l-lavasan-land": ["villa", "60% 60%", 2.4, "saturate(1.1)"],
  "l-nowshahr-land": ["villa", "72% 100%", 1.3, "brightness(1.05)"],
  "l-pasdaran-office-rent": ["office", "88% 40%", 1.5],
  "l-zaferan-rent": ["room", "42% 70%", 1.35],
  "l-vanak-rent": ["block", "12% 62%", 1.7, "saturate(.92)"],
  "l-pasdaran-rent": ["kitchen", "50% 60%", 1.05],
  "l-lavasan-rent": ["living", "72% 62%", 1.25]
};

const ALTS = {
  villa: "عکس ویلای شیشه‌ای با استخر و منظره‌ی شهر در غروب",
  block: "عکس ساختمان آپارتمانی با بالکن‌های روشن و درختان",
  room: "عکس نشیمن گرم با پنجره‌ی بلند رو به شهر",
  living: "عکس نشیمن روشن با کاناپه‌ی سفالی و درخت زیتون",
  kitchen: "عکس آشپزخانه با جزیره‌ی مرمر و صندلی‌های مخمل",
  office: "عکس اتاق جلسه با قفسه‌ی کتاب و صندلی‌های چرمی"
};

function photoHtml(l, alt, eager) {
  const c = CROPS[l.id] || ["block", "50% 50%", 1];
  const style = `--pos:${c[1]};--z:${c[2]};${c[3] ? "--fx:" + c[3] + ";" : ""}`;
  const w = IMG_W[c[0]] || 1200;
  return `<img class="crop" src="${IMG[c[0]]}" alt="${esc(alt)}" width="${w}" height="900"${eager ? "" : ' loading="lazy" decoding="async"'} style="${style}">`;
}

function altFor(l) {
  const c = CROPS[l.id];
  return l.alt || (c ? ALTS[c[0]] : l.title);
}

/* ---------- state and elements ---------- */

const form = $("#filters");
const ledger = $("#ledger");
const emptyBox = $("#empty");
const countEl = $("#result-count");
const favCountEl = $("#fav-count");
const priceInput = $("#f-price");
const priceOut = $("#f-price-out");
const priceLabel = $("#f-price-label");
const hoodSelect = $("#f-hood");
const favsOnlyBox = $("#f-favs");

const dialog = $("#detail");
const contactForm = $("#contact-form");
let lastOpener = null;
let skipFocusRestore = false;
let currentId = null;

const DEFAULT_EMPTY_TITLE = $("#empty-title").textContent;
const DEFAULT_EMPTY_TEXT = $("#empty-text").textContent;

/* ---------- filters ---------- */

function populateHoods() {
  const hoods = Array.from(new Set(LISTINGS.map((l) => l.hood))).sort((a, b) => a.localeCompare(b, "fa"));
  hoods.forEach((h) => {
    const opt = document.createElement("option");
    opt.value = h;
    opt.textContent = h;
    hoodSelect.append(opt);
  });
}

function currentDeal() {
  const checked = form.querySelector('input[name="deal"]:checked');
  return checked ? checked.value : "buy";
}

/* default sits at ~60% of the range so the thumb never starts pinned to an edge */
const SLIDER = {
  buy: { min: 2, max: 200, value: 120, label: "سقف قیمت" },
  rent: { min: 1, max: 40, value: 24, label: "سقف رهن" }
};

function configureSlider() {
  const cfg = SLIDER[currentDeal()];
  priceInput.min = String(cfg.min);
  priceInput.max = String(cfg.max);
  priceInput.value = String(cfg.value);
  priceLabel.textContent = cfg.label;
  $("#f-price-min").textContent = nf0.format(cfg.min) + " میلیارد";
  $("#f-price-max").textContent = nf0.format(cfg.max) + " میلیارد";
}

function setFill(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const pct = ((Number(input.value) - min) / (max - min)) * 100;
  input.style.setProperty("--fill", pct.toFixed(1) + "%");
}

function updatePriceOut() {
  const text = billions(Number(priceInput.value));
  priceOut.textContent = text;
  priceInput.setAttribute("aria-valuetext", text);
  setFill(priceInput);
}

function isDefaultFilters() {
  const f = readFilters();
  return f.deal === "buy" && f.type === "all" && f.hood === "all" && f.rooms === 0 &&
    f.maxPrice === SLIDER.buy.value && !f.favsOnly && f.sort === "featured";
}

function readFilters() {
  return {
    deal: currentDeal(),
    type: $("#f-type").value,
    hood: hoodSelect.value,
    rooms: Number($("#f-rooms").value),
    maxPrice: Number(priceInput.value),
    favsOnly: favsOnlyBox.checked,
    sort: $("#f-sort").value
  };
}

function applyFilters() {
  const f = readFilters();
  const rows = LISTINGS.map((l, index) => ({ l, index })).filter(({ l }) => {
    if (l.deal !== f.deal) return false;
    if (f.type !== "all" && l.type !== f.type) return false;
    if (f.hood !== "all" && l.hood !== f.hood) return false;
    if (l.rooms < f.rooms) return false;
    if (l.price > f.maxPrice) return false;
    if (f.favsOnly && !favs.has(l.id)) return false;
    return true;
  });

  rows.sort((a, b) => {
    if (f.sort === "price-asc") return a.l.price - b.l.price || a.index - b.index;
    if (f.sort === "price-desc") return b.l.price - a.l.price || a.index - b.index;
    if (f.sort === "area-desc") return b.l.area - a.l.area || a.index - b.index;
    return a.index - b.index;
  });

  return { filters: f, items: rows.map((r) => r.l) };
}

const HEART_PATH = "M12 21s-7.5-4.6-9.5-9.2C1.1 8.5 3 5 6.4 5c2 0 3.6 1.1 5.6 3.3C14 6.1 15.6 5 17.6 5 21 5 22.9 8.5 21.5 11.8 19.5 16.4 12 21 12 21z";

function specLine(l) {
  const bits = [nf0.format(l.area) + " متر"];
  if (l.rooms > 0) bits.push(nf0.format(l.rooms) + (l.type === "office" ? " اتاق" : " خواب"));
  if (l.parking > 0) bits.push(nf0.format(l.parking) + " پارکینگ");
  if (l.built) bits.push("ساخت " + nf0.format(l.built).replace(/٬/g, ""));
  return bits;
}

function rowHtml(l) {
  const p = priceParts(l);
  const saved = favs.has(l.id);
  const specs = specLine(l).map((b) => `<li>${esc(b)}</li>`).join("");
  const perUnit = l.deal === "rent" ? "اجاره " + nf0.format(l.rent) + " میلیون" : p.sub;
  return `<li class="card" data-id="${l.id}">
    <div class="card-media">
      ${photoHtml(l, "", false)}
      <span class="tag">${DEAL_LABEL[l.deal]}</span>
      <button type="button" class="fav" data-fav="${l.id}" aria-pressed="${saved}" aria-label="ذخیره‌ی «${esc(l.title)}»">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}"/></svg>
      </button>
      <div class="card-price">
        <p class="card-amount num"><small>${p.label}</small> ${p.main} <span>${p.unit}</span></p>
        <p class="card-sub num">${esc(perUnit)}</p>
      </div>
    </div>
    <div class="card-body">
      <p class="card-kind">${TYPE_LABEL[l.type]} · ${esc(l.hood)}</p>
      <h3 class="card-title"><button type="button" class="card-open" data-open="${l.id}">${esc(l.title)}</button></h3>
      <p class="card-addr">${esc(l.addr)}</p>
      <ul class="card-specs num">${specs}</ul>
    </div>
  </li>`;
}

function updateFavCount() {
  favCountEl.textContent = nf0.format(favs.size);
  favCountEl.hidden = favs.size === 0;
}

function render() {
  const { filters, items } = applyFilters();
  ledger.innerHTML = items.map(rowHtml).join("");
  ledger.hidden = items.length === 0;
  emptyBox.hidden = items.length !== 0;

  const dealWord = filters.deal === "rent" ? "برای رهن و اجاره" : "برای خرید";
  countEl.textContent = items.length === 0
    ? "ملکی پیدا نشد"
    : nf0.format(items.length) + " ملک " + dealWord + " پیدا شد";

  if (items.length === 0) {
    const noSaved = filters.favsOnly && favs.size === 0;
    $("#empty-title").textContent = noSaved ? "هنوز ملکی ذخیره نکرده‌اید" : DEFAULT_EMPTY_TITLE;
    $("#empty-text").textContent = noSaved
      ? "با زدن قلب کنار هر ملک، آن را برای مقایسه‌ی بعدی اینجا نگه می‌داریم."
      : DEFAULT_EMPTY_TEXT;
  }
  updateFavCount();
  $("#clear-filters").hidden = isDefaultFilters();
}

function resetFilters() {
  form.reset();
  configureSlider();
  updatePriceOut();
  render();
  const first = form.querySelector('input[name="deal"]:checked');
  if (first) first.focus();
}

/* ---------- favorites toggling ---------- */

function setFavButtons(id) {
  const saved = favs.has(id);
  $$(`[data-fav="${id}"]`).forEach((btn) => btn.setAttribute("aria-pressed", String(saved)));
  if (currentId === id) syncDetailFav();
}

function toggleFav(id) {
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  saveFavs();
  updateFavCount();
  setFavButtons(id);

  if (favsOnlyBox.checked) {
    render();
    const next = $(".fav", ledger);
    if (next) next.focus();
    else if (dialog.open) return;
    else favsOnlyBox.focus();
  }
}

function syncDetailFav() {
  const btn = $("#detail-fav");
  const saved = favs.has(currentId);
  btn.setAttribute("aria-pressed", String(saved));
  $("span", btn).textContent = saved ? "ذخیره‌شده" : "ذخیره";
}

/* ---------- detail dialog ---------- */

function openDetail(id, opener) {
  const l = byId(id);
  if (!l) return;
  currentId = id;
  lastOpener = opener || document.activeElement;

  const media = $("#detail-media");
  media.innerHTML = photoHtml(l, altFor(l), true);

  $("#detail-kind").textContent = DEAL_LABEL[l.deal] + " · " + TYPE_LABEL[l.type];
  $("#detail-title").textContent = l.title;
  $("#detail-addr").textContent = l.hood + "، " + l.addr;
  $("#detail-price").textContent = priceText(l);

  const specs = [["متراژ", nf0.format(l.area) + " متر"]];
  if (l.rooms > 0) specs.push([l.type === "office" ? "تعداد اتاق" : "اتاق خواب", nf0.format(l.rooms)]);
  if (l.parking > 0) specs.push(["پارکینگ", nf0.format(l.parking)]);
  if (l.built) specs.push(["سال ساخت", nf0.format(l.built).replace(/٬/g, "")]);
  l.extra.forEach((pair) => specs.push(pair));
  $("#detail-specs").innerHTML = specs
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="num">${esc(v)}</dd></div>`)
    .join("");

  $("#detail-features").innerHTML = l.features.map((f) => `<li>${esc(f)}</li>`).join("");
  $("#detail-fav").dataset.fav = id;
  $("#detail-calc").hidden = l.deal === "rent";
  syncDetailFav();
  resetContact();

  document.documentElement.classList.add("modal-open");
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  dialog.scrollTop = 0;
}

function closeDetail() {
  if (typeof dialog.close === "function") dialog.close();
  else {
    dialog.removeAttribute("open");
    handleClosed();
  }
}

function handleClosed() {
  document.documentElement.classList.remove("modal-open");
  if (!skipFocusRestore && lastOpener && document.contains(lastOpener)) {
    lastOpener.focus({ preventScroll: true });
  }
  skipFocusRestore = false;
  currentId = null;
}

/* ---------- contact form ---------- */

const contactFields = {
  name: { input: $("#k-name"), err: $("#k-name-err") },
  mobile: { input: $("#k-mobile"), err: $("#k-mobile-err") }
};

function validateName() {
  const value = contactFields.name.input.value.trim();
  if (!value) return "نام و نام خانوادگی را وارد کنید.";
  if (value.split(/\s+/).length < 2 || value.length < 5) return "نام و نام خانوادگی را کامل و با فاصله بنویسید.";
  return "";
}

function validateMobile() {
  const raw = contactFields.mobile.input.value.trim();
  if (!raw) return "شماره موبایل را وارد کنید.";
  if (!/^09\d{9}$/.test(toLatinDigits(raw))) {
    return "شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود، مثل ۰۹۱۲۳۴۵۶۷۸۹.";
  }
  return "";
}

const validators = { name: validateName, mobile: validateMobile };

function showFieldError(key, message) {
  const { input, err } = contactFields[key];
  err.textContent = message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function resetContact() {
  contactForm.reset();
  Object.keys(contactFields).forEach((key) => showFieldError(key, ""));
}

Object.keys(contactFields).forEach((key) => {
  const { input } = contactFields[key];
  input.addEventListener("blur", () => {
    if (input.value !== "" || input.hasAttribute("aria-invalid")) showFieldError(key, validators[key]());
  });
  input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) showFieldError(key, validators[key]());
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let firstBad = null;
  Object.keys(contactFields).forEach((key) => {
    const message = validators[key]();
    showFieldError(key, message);
    if (message && !firstBad) firstBad = contactFields[key].input;
  });
  if (firstBad) {
    firstBad.focus();
    return;
  }
  const l = byId(currentId);
  const title = l ? l.title : "ملک";
  closeDetail();
  window.toast("درخواست بازدید برای «" + title + "» ثبت شد. مشاور به‌زودی تماس می‌گیرد.");
});

/* ---------- hero ---------- */

const heroImgs = $$("#hero-view [data-slide]");
const dialBtns = $$("#hero-view [data-dial]");
let heroIndex = 0;

function setHero(i) {
  heroIndex = i;
  heroImgs.forEach((img, n) => {
    const on = n === i;
    img.toggleAttribute("data-active", on);
    if (on) img.removeAttribute("aria-hidden");
    else img.setAttribute("aria-hidden", "true");
    if (on) img.loading = "eager";
  });
  dialBtns.forEach((btn, n) => btn.setAttribute("aria-pressed", String(n === i)));
  $("#hero-dial").style.setProperty("--i", String(i));
  const l = byId(HERO_IDS[i]);
  $("#hero-place").textContent = TYPE_LABEL[l.type] + " · " + l.hood;
  $("#hero-title-text").textContent = l.title;
  $("#hero-price-text").textContent = priceText(l);
}

dialBtns.forEach((btn) => {
  btn.addEventListener("click", () => setHero(Number(btn.dataset.dial)));
});

$("#hero-open").addEventListener("click", (e) => openDetail(HERO_IDS[heroIndex], e.currentTarget));

/* ---------- calculator ---------- */

const calcEls = {
  price: $("#c-price"),
  down: $("#c-down"),
  years: $("#c-years"),
  rate: $("#c-rate"),
  priceErr: $("#c-price-err"),
  downErr: $("#c-down-err"),
  rateErr: $("#c-rate-err"),
  yearsOut: $("#c-years-out"),
  monthly: $("#r-monthly"),
  loan: $("#r-loan"),
  total: $("#r-total"),
  interest: $("#r-interest"),
  donut: $("#r-donut"),
  pct: $("#r-pct"),
  count: $("#r-count"),
  share: $("#r-share")
};

function setCalcError(input, errEl, message) {
  errEl.textContent = message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function clearResults() {
  ["monthly", "loan", "total", "interest", "pct", "count"].forEach((k) => {
    calcEls[k].textContent = "—";
  });
  calcEls.share.textContent = "—";
  calcEls.donut.setAttribute("stroke-dasharray", "0 100");
}

/* annuity: payment = L * r / (1 - (1 + r)^-n), r monthly rate, n months */
function annuity(loan, annualPercent, years) {
  const n = years * 12;
  const r = annualPercent / 100 / 12;
  if (r === 0) return loan / n;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}

function calculate() {
  const price = parseFloat(toLatinDigits(calcEls.price.value));
  const down = calcEls.down.value.trim() === "" ? 0 : parseFloat(toLatinDigits(calcEls.down.value));
  const rate = parseFloat(toLatinDigits(calcEls.rate.value));
  const years = Number(calcEls.years.value);
  calcEls.yearsOut.textContent = nf0.format(years) + " سال";
  setFill(calcEls.years);

  const priceBad = !(price > 0);
  const downBad = Number.isNaN(down) || down < 0 || (!priceBad && down >= price);
  const rateBad = !(rate >= 0 && rate <= 100);

  setCalcError(calcEls.price, calcEls.priceErr, priceBad ? "قیمت ملک را به میلیون تومان و با عدد وارد کنید." : "");
  setCalcError(
    calcEls.down,
    calcEls.downErr,
    downBad ? "پیش‌پرداخت باید عددی کمتر از قیمت ملک باشد." : ""
  );
  setCalcError(calcEls.rate, calcEls.rateErr, rateBad ? "نرخ سود را بین ۰ تا ۱۰۰ درصد وارد کنید." : "");

  if (priceBad || downBad || rateBad) {
    clearResults();
    return;
  }

  const loan = price - down;
  const monthly = annuity(loan, rate, years);
  const total = monthly * years * 12;
  calcEls.monthly.textContent = money(monthly);
  calcEls.loan.textContent = money(loan);
  calcEls.total.textContent = money(total);
  calcEls.interest.textContent = money(total - loan);
  const pct = Math.max(0, Math.min(100, (loan / total) * 100));
  calcEls.donut.setAttribute("stroke-dasharray", pct.toFixed(1) + " " + (100 - pct).toFixed(1));
  calcEls.pct.textContent = nf0.format(Math.round(pct)) + "٪";
  calcEls.count.textContent = nf0.format(years * 12) + " قسط";
  calcEls.share.textContent = nf0.format(Math.round((down / price) * 100)) + "٪ از قیمت ملک";
}

function groupInput(input) {
  const n = parseFloat(toLatinDigits(input.value));
  if (n >= 0) input.value = nf2.format(n);
}

["price", "down", "years", "rate"].forEach((key) => calcEls[key].addEventListener("input", calculate));
calcEls.price.addEventListener("blur", () => groupInput(calcEls.price));
calcEls.down.addEventListener("blur", () => groupInput(calcEls.down));

/* ---------- wiring ---------- */

form.addEventListener("submit", (e) => e.preventDefault());

function onFilterChange(e) {
  if (e.target.name === "deal") configureSlider();
  updatePriceOut();
  render();
}

form.addEventListener("input", onFilterChange);
form.addEventListener("change", (e) => {
  if (e.target.type === "radio" || e.target.tagName === "SELECT" || e.target.type === "checkbox") onFilterChange(e);
});

$("#reset-filters").addEventListener("click", resetFilters);
$("#clear-filters").addEventListener("click", resetFilters);

ledger.addEventListener("click", (e) => {
  const heart = e.target.closest("[data-fav]");
  if (heart) {
    toggleFav(heart.dataset.fav);
    return;
  }
  const open = e.target.closest("[data-open]");
  if (open) openDetail(open.dataset.open, open);
});

$("#detail-fav").addEventListener("click", () => toggleFav(currentId));
$("#detail-close").addEventListener("click", closeDetail);

dialog.addEventListener("click", (e) => {
  if (e.target === dialog) closeDetail();
});
dialog.addEventListener("close", handleClosed);

$("#detail-calc").addEventListener("click", () => {
  const l = byId(currentId);
  if (!l) return;
  calcEls.price.value = nf0.format(l.price * 1000);
  calcEls.down.value = nf0.format(Math.round(l.price * 300));
  calculate();
  skipFocusRestore = true;
  closeDetail();
  $("#calc").scrollIntoView();
  window.toast("قیمت این ملک و پیش‌پرداخت ۳۰ درصدی در محاسبه‌گر گذاشته شد.");
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const toggle = $("[data-nav-toggle]");
  if (toggle && toggle.getAttribute("aria-expanded") === "true") {
    toggle.click();
    toggle.focus();
  }
});

populateHoods();
configureSlider();
updatePriceOut();
render();
setHero(0);
calculate();

/* ---------- look 1: a tower at dusk, one lift button per floor ---------- */

function tower() {
  const box = $("#tower"), lift = $("#lift"), FLOORS = 9;
  const views = ["حیاط و باغچه", "کوچه‌ی چنارها", "بالای درخت‌ها", "پارک روبه‌رو", "بام‌های محله", "برج میلاد", "شهر تا میدان آزادی", "شهر و کوه", "سیصد و شصت درجه"];
  let now = 6, since = 0;
  const floors = [], parts = [];
  for (let i = 0; i < FLOORS; i++) {
    const top = i === FLOORS - 1, w = top ? 1.7 : 2.3, d = top ? 1.2 : 1.6, group = { at: [0, 0.75 + i * 0.52, 0], turn: [0, 0, 0], y: 0.75 + i * 0.52, out: 0 };
    floors.push(group);
    group.body = { in: group, box: [w, 0.44, d], r: 0.02, color: "#31465a", rough: 0.35, lights: 0.7 + i * 0.02, tint: "#ffc36b" };
    parts.push(group.body, { in: group, box: [w + 0.22, 0.07, d + 0.26], r: 0.02, at: [0, 0.25, 0], color: "#d9cdbb", rough: 0.7 });
    if (!top) parts.push({ in: group, box: [0.9, 0.16, 0.05], r: 0.01, at: [i % 2 ? 0.55 : -0.55, -0.1, d / 2 + 0.13], color: "#9fc3cf", rough: 0.1, alpha: 0.5 });
  }
  parts.push({ box: [3.4, 0.5, 2.6], r: 0.03, at: [0, 0.2, 0], color: "#b9a88f", rough: 0.9 });
  [[-3.2, 1.6, -2.4, 1.5], [-4.9, 1, 0.2, 1.5], [-1.2, 1.3, -4.6, 2], [-6.4, 1.9, -3.4, 1.8], [-8.4, 1.2, -1.6, 2.1], [2.6, 0.7, -3.6, 1.6]].forEach(([x, h, z, w], i) =>
    parts.push({ box: [w, h * 2, w], r: 0.02, at: [x, h, z], color: "#22374a", rough: 0.8, lights: 0.22 + i * 0.02, tint: "#ffb869" }));
  const { smooth } = window.solid;
  [[1.9, 1.7], [-2.1, 1.5], [-1.5, 2], [2.5, 0.4], [-2.6, 0.2], [0.9, 2.1]].forEach(([x, z], i) => parts.push({ lathe: smooth([[0, 0.05], [0.16, 0.2], [0.27, 0.5], [0.2, 0.85], [0, 1.1]]), at: [x, 0, z], size: 0.8 + (i % 3) * 0.22, color: "#2f6152", rough: 1 }));
  parts.push({ box: [40, 0.1, 40], r: 0.01, at: [0, -0.1, 0], color: "#182c3b", rough: 1 });

  const stage = window.solid(box, {
    parts, eye: [5, 3.6, 8.4], look: [0, 2.6, 0], sky: "#7f8fb4", floor: "#d98a5a", key: "#ffd9b0", shadows: [],
    fit(s, w, h) { const wide = w / h > 1.1; s.zoom = wide ? 2.35 : 1.62; s.shift = wide ? [-0.34, -0.06] : [0, -0.3]; },
    frame(t, s) {
      since = since || t;
      const rise = s.still ? 9 : t - since;
      floors.forEach((g, i) => {
        const on = i === now, p = Math.min(1, Math.max(0, rise * 1.5 - i * 0.16)), e = 1 - Math.pow(1 - p, 3);
        g.out += ((on ? 1 : 0) - g.out) * (s.still ? 1 : 0.09);
        g.at = [g.out * 0.7, g.y + (1 - e) * 5, g.out * 0.5];
        g.size = e || 0.001;
        g.body.glow = g.out * 0.7; g.body.color = on ? "#c98a3a" : "#31465a";
      });
      const a = 0.55 + s.x * 0.5 + (s.spin || 0) * 0.5 + Math.sin(t * 0.12) * 0.25;
      s.eye = [Math.sin(a) * 9.6, 3.4 - s.y * 1.6, Math.cos(a) * 9.6];
    },
  });

  const buttons = document.createElement("div"), card = document.createElement("div");
  buttons.className = "lift-buttons"; buttons.setAttribute("role", "group"); buttons.setAttribute("aria-label", "انتخاب طبقه");
  card.className = "lift-card"; card.setAttribute("aria-live", "polite");
  const show = (i) => {
    now = i;
    const area = i === FLOORS - 1 ? 310 : 185, meter = 118 + i * 9;
    card.innerHTML = `<p class="lift-floor">${i === FLOORS - 1 ? "پنت‌هاوس" : "طبقه‌ی " + nf0.format(i + 1)}</p><p>${nf0.format(area)} متر، ${nf0.format(i === FLOORS - 1 ? 4 : 3)} خواب، رو به ${views[i]}</p><p class="lift-price num">${nf0.format(Math.round(area * meter / 1000))} میلیارد تومان</p>`;
    $$("button", buttons).forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.floor) === i)));
    if (stage && stage.still) stage.draw();
  };
  for (let i = FLOORS - 1; i >= 0; i--) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.floor = i; b.className = "num"; b.textContent = nf0.format(i + 1);
    b.addEventListener("click", () => { clearInterval(tour); show(i); });
    buttons.append(b);
  }
  lift.append(card, buttons);
  const tour = stage && !stage.still ? setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) show((now + 1) % FLOORS); }, 3600) : 0;
  show(6);
}

/* ---------- look 2: the city as a map with a price on every neighbourhood ---------- */

function cityMap() {
  const box = $("#citymap");
  const PLACES = { "نوشهر": [27, 13], "لواسان": [84, 38], "نیاوران": [62, 47], "زعفرانیه": [36, 50], "الهیه": [47, 65], "پاسداران": [74, 67], "ونک": [30, 82] };
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let blocks = "";
  for (let y = 0; y < 13; y++) for (let x = 0; x < 20; x++) {
    const w = 26 + rnd() * 12, h = 20 + rnd() * 10, kind = rnd();
    blocks += `<rect x="${x * 44 + rnd() * 4}" y="${y * 36 + rnd() * 4}" width="${w}" height="${h}" rx="5" class="${kind > 0.93 ? "park" : kind > 0.8 ? "tint" : "house"}"/>`;
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const roads = ["M-20 610C160 560 240 470 420 480S700 420 840 330", "M250 760C290 620 330 560 330 460S270 330 300 290", "M620 760C600 640 640 560 560 460S520 330 560 280"];
  box.innerHTML = `<svg viewBox="0 0 800 740" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="800" height="740" class="land"/>
    <g transform="rotate(-9 400 500) translate(-40 270)">${blocks}</g>
    ${roads.map((d) => `<path d="${d}" class="road"/><path d="${d}" class="lane"/>`).join("")}
    <path d="M-10 0H810V96C700 128 620 74 500 108S300 150 180 112 60 132 -10 108Z" class="sea"/>
    <path d="M60 60q14-10 28 0t28 0M420 42q14-10 28 0t28 0M650 66q14-10 28 0t28 0" class="wave"/>
    <path d="M-10 300L70 196 120 236 214 150 300 246 372 172 470 262 566 158 640 232 716 180 810 280V318C640 286 500 330 360 304S120 300 -10 326Z" class="hill"/>
    <path d="M214 150L184 178 206 188 222 176 240 190 246 184ZM566 158L540 184 562 194 580 180 596 190 598 186ZM372 172L350 194 372 200 392 196Z" class="snow"/>
    ${still ? "" : roads.map((d, i) => `<circle r="6" class="car"><animateMotion dur="${15 + i * 5}s" repeatCount="indefinite" path="${d}"/></circle>`).join("")}
  </svg><div class="pin-card" id="pin-card" aria-live="polite"></div>`;
  const card = $("#pin-card"), pins = [];
  const pick = (hood) => {
    const l = LISTINGS.find((x) => x.hood === hood && x.deal === "buy") || LISTINGS.find((x) => x.hood === hood);
    pins.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.hood === hood)));
    card.innerHTML = `<div class="pin-photo">${photoHtml(l, altFor(l), true)}</div><div><p>${esc(TYPE_LABEL[l.type])} در ${esc(hood)}، ${nf0.format(l.area)} متر</p><strong>${esc(l.title)}</strong><button type="button" class="btn btn-primary">دیدن ملک</button></div>`;
    $("button", card).addEventListener("click", (e) => openDetail(l.id, e.currentTarget));
  };
  Object.keys(PLACES).forEach((hood, i) => {
    const all = LISTINGS.filter((l) => l.hood === hood);
    if (!all.length) return;
    const buy = all.filter((l) => l.deal === "buy").map((l) => l.price), b = document.createElement("button");
    b.type = "button"; b.className = "pin"; b.dataset.hood = hood;
    b.style.cssText = `left:${PLACES[hood][0]}%;top:${PLACES[hood][1]}%;--d:${i * 0.09}s`;
    b.innerHTML = `<b>${esc(hood)}</b><span class="num">${buy.length ? "از " + nf1.format(Math.min(...buy)) + " میلیارد" : "رهن و اجاره"}</span>`;
    b.addEventListener("click", () => pick(hood));
    pins.push(b); box.append(b);
  });
  pick("نیاوران");
}

if (document.documentElement.dataset.look === "1") tower();
if (document.documentElement.dataset.look === "2") cityMap();
