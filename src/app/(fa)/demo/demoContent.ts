import type { LucideIcon } from "lucide-react";
import { Activity, BedDouble, CalendarCheck, ChefHat, Dumbbell, Gem, HeartPulse, Home, KeyRound, Leaf, MapPin, Mountain, Package, ShieldCheck, ShoppingBag, Sparkles, Stethoscope, Timer, Truck, UtensilsCrossed, Waves, Wine, Scissors, Hammer, Scale, Sofa, Ruler, GraduationCap, BookOpen, Languages, Palette, FileSignature, Laptop, Lock, Clock } from "lucide-react";

export type Business = "restaurant" | "clinic" | "shop" | "realestate" | "hotel" | "fitness" | "beauty" | "law" | "interior" | "education";
export type HeroLayout = "cover" | "split" | "editorial";
export type Surface = "light" | "dark" | "warm";
export type Corners = "sharp" | "soft" | "round";

export type DemoImage = { src: string; label: string; position?: string };
type Card = { icon: LucideIcon; title: string; text: string };
type Item = { title: string; meta: string; price: string };

export type BusinessContent = {
  label: string;
  icon: LucideIcon;
  name: string;
  headline: string;
  subline: string;
  cta: string;
  secondary: string;
  nav: [string, string, string];
  eyebrow: string;
  accent: string;
  layout: HeroLayout;
  surface: Surface;
  images: DemoImage[];
  badge: { value: string; label: string };
  stats: [string, string][];
  cards: Card[];
  itemsTitle: string;
  /** Heading of the "why us" section, written for this business. */
  why: string;
  /** Label of the search/booking strip button: an action, not the hero CTA. */
  search: string;
  /** One module that only this kind of business has: menu, timetable, rooms… */
  feature: { eyebrow: string; title: string; text: string; rows: [string, string, string][] };
  /** Initials shown in the hero's social-proof avatars. */
  people: [string, string, string];
  items: Item[];
  quote: { text: string; by: string };
  band: string;
};

export const businesses: Record<Business, BusinessContent> = {
  restaurant: {
    label: "رستوران و کافه", icon: UtensilsCrossed, name: "ترنج", headline: "شبی که طعمش در خاطر می‌ماند",
    subline: "آشپزخانهٔ ایرانی با اجرای امروزی؛ منوی فصلی، فضای گرم و رزرو آنلاین میز در چند ثانیه.",
    cta: "رزرو میز", secondary: "دیدن منو", nav: ["منو", "داستان ما", "رویدادها"], eyebrow: "آشپزخانهٔ ایرانی معاصر", accent: "#e0a15a", layout: "cover", surface: "warm",
    images: [
      { src: "/demos/cartoon/restaurant-hero.webp", label: "میز شام", position: "25% 50%" },
      { src: "/demos/cartoon/restaurant-2.webp", label: "سالن", position: "50% 50%" },
      { src: "/demos/cartoon/restaurant-3.webp", label: "فسنجان", position: "50% 50%" },
    ],
    badge: { value: "۴٫۹", label: "امتیاز مهمان‌ها" },
    stats: [["۱۲", "سال تجربه"], ["۴۰+", "غذای فصلی"], ["۲ دقیقه", "رزرو آنلاین"]],
    cards: [
      { icon: ChefHat, title: "منوی فصلی", text: "هر فصل، مواد تازه و دستورهای تازه." },
      { icon: Wine, title: "فضای خصوصی", text: "سالن جدا برای جشن‌ها و جلسه‌ها." },
      { icon: CalendarCheck, title: "رزرو فوری", text: "انتخاب ساعت و میز، بدون تماس تلفنی." },
    ],
    itemsTitle: "پیشنهاد سرآشپز",
    items: [
      { title: "شام در سالن آجری", meta: "رزرو میز ۲ تا ۸ نفره", price: "رزرو" },
      { title: "خورش فسنجان با پلو زعفرانی", meta: "غذای اصلی", price: "۴۸۰ هزار" },
      { title: "کباب کوبیده و چای", meta: "از منقل", price: "۵۲۰ هزار" },
    ],
    quote: { text: "از لحظهٔ رزرو تا آخرین چای، همه‌چیز دقیق و دلنشین بود.", by: "مهمان شب یلدا" },
    why: "سفره‌ای که هر فصل تازه می‌شود", search: "بررسی میز خالی",
    feature: { eyebrow: "منوی امشب", title: "از منقل و دیگ، تا دسر", text: "هر شب سه غذای فصلی کنار منوی ثابت سرو می‌شود.", rows: [["دیزی سنگی", "با نان سنگک تازه", "۳۹۰ هزار"], ["میرزاقاسمی دودی", "پیش‌غذا • گیاهی", "۱۸۰ هزار"], ["ماهی شکم‌پر جنوبی", "غذای فصل", "۶۲۰ هزار"], ["فالوده با بستنی سنتی", "دسر", "۱۴۰ هزار"]] },
    people: ["م", "س", "ر"],
    band: "میز امشب را همین حالا رزرو کنید",
  },
  clinic: {
    label: "کلینیک و سلامت", icon: HeartPulse, name: "کلینیک سوسن", headline: "مراقبتی دقیق، نزدیک به شما",
    subline: "پزشکان متخصص، نوبت‌دهی آنلاین و پیگیری درمان؛ هر چیزی که برای یک مراجعهٔ آسوده لازم دارید.",
    cta: "دریافت نوبت", secondary: "پزشکان ما", nav: ["خدمات", "پزشکان", "سؤالات"], eyebrow: "مرکز تخصصی سلامت خانواده", accent: "#1f8f84", layout: "split", surface: "light",
    images: [
      { src: "/demos/cartoon/clinic-hero.webp", label: "مشاوره", position: "18% 50%" },
      { src: "/demos/cartoon/clinic-2.webp", label: "پذیرش", position: "50% 50%" },
      { src: "/demos/cartoon/clinic-3.webp", label: "میز پزشک", position: "50% 50%" },
    ],
    badge: { value: "+۱۸٬۰۰۰", label: "مراجعهٔ موفق" },
    stats: [["۲۴", "پزشک متخصص"], ["۱۲", "حوزهٔ درمانی"], ["همان روز", "نوبت فوری"]],
    cards: [
      { icon: Stethoscope, title: "معاینهٔ تخصصی", text: "از پزشک عمومی تا فوق‌تخصص، در یک مرکز." },
      { icon: CalendarCheck, title: "نوبت آنلاین", text: "انتخاب پزشک و ساعت، با یادآور پیامکی." },
      { icon: ShieldCheck, title: "پروندهٔ امن", text: "نتایج و نسخه‌ها همیشه در دسترس شما." },
    ],
    itemsTitle: "خدمات پرمراجعه",
    items: [
      { title: "چکاپ کامل سالانه", meta: "۴۵ دقیقه", price: "رزرو" },
      { title: "مشاورهٔ تغذیه", meta: "حضوری و آنلاین", price: "رزرو" },
      { title: "پوست و زیبایی", meta: "متخصص پوست", price: "رزرو" },
    ],
    quote: { text: "نوبت گرفتن چند ثانیه طول کشید و پزشک با حوصله همه‌چیز را توضیح داد.", by: "مراجعه‌کنندهٔ کلینیک" },
    why: "مراجعه‌ای آرام، از نوبت تا نسخه", search: "جست‌وجوی نوبت",
    feature: { eyebrow: "برنامهٔ این هفته", title: "پزشکان در دسترس", text: "ساعت حضور پزشکان؛ نوبت‌ها هر روز ساعت ۸ صبح باز می‌شوند.", rows: [["دکتر سارا نیک‌نام", "پوست و مو", "شنبه تا دوشنبه"], ["دکتر امیر رحیمی", "قلب و عروق", "یکشنبه و سه‌شنبه"], ["دکتر لیلا کاظمی", "زنان و زایمان", "هر روز صبح"], ["دکتر حامد صدری", "دندان‌پزشکی", "چهارشنبه"]] },
    people: ["ن", "ک", "ر"],
    band: "اولین نوبت خود را آنلاین بگیرید",
  },
  shop: {
    label: "فروشگاه آنلاین", icon: ShoppingBag, name: "آبسنگ", headline: "مراقبت روزانه، به زبان طبیعت",
    subline: "سرم‌ها و کرم‌هایی با عصارهٔ گیاهان ایرانی؛ ارسال سریع به سراسر کشور و ضمانت اصالت کالا.",
    cta: "خرید محصولات", secondary: "پرفروش‌ها", nav: ["محصولات", "مجموعه‌ها", "مجله"], eyebrow: "مجموعهٔ تازهٔ زمستان", accent: "#8c6a4a", layout: "split", surface: "warm",
    images: [
      { src: "/demos/cartoon/shop-hero.webp", label: "محصولات", position: "18% 50%" },
      { src: "/demos/cartoon/shop-2.webp", label: "سرم", position: "50% 50%" },
      { src: "/demos/cartoon/shop-3.webp", label: "مجموعه", position: "50% 50%" },
    ],
    badge: { value: "ارسال رایگان", label: "خرید بالای ۱٫۵ میلیون" },
    stats: [["۱۲۰+", "محصول اصل"], ["۴۸ ساعت", "ارسال سراسری"], ["۷ روز", "ضمانت بازگشت"]],
    cards: [
      { icon: Leaf, title: "ترکیبات گیاهی", text: "فرمول‌های ملایم و بدون مواد آزارنده." },
      { icon: Truck, title: "ارسال سریع", text: "بسته‌بندی امن و پیگیری لحظه‌ای سفارش." },
      { icon: Gem, title: "باشگاه مشتریان", text: "امتیاز هر خرید، تخفیف خرید بعدی." },
    ],
    itemsTitle: "پرفروش‌های این هفته",
    items: [
      { title: "سرم آبرسان گل‌محمدی", meta: "۳۰ میلی‌لیتر", price: "۶۹۰ هزار" },
      { title: "کرم شب زعفران", meta: "۵۰ میلی‌لیتر", price: "۸۲۰ هزار" },
      { title: "شویندهٔ ملایم چای سبز", meta: "۲۰۰ میلی‌لیتر", price: "۳۹۰ هزار" },
    ],
    quote: { text: "بسته‌بندی بی‌نقص بود و دو روزه رسید. سرم گل‌محمدی واقعاً معرکه است.", by: "مشتری از شیراز" },
    why: "ساخته از مواد ساده، برای پوست حساس", search: "نمایش محصولات",
    feature: { eyebrow: "روتین پیشنهادی", title: "سه قدم برای هر صبح", text: "ترکیبی که بیشتر مشتری‌ها با آن شروع می‌کنند.", rows: [["۱. پاک‌کنندهٔ ملایم", "ژل گل‌ختمی • ۱۵۰ میل", "۳۲۰ هزار"], ["۲. سرم آبرسان", "هیالورونیک • ۳۰ میل", "۵۸۰ هزار"], ["۳. کرم سبک روز", "عصارهٔ چای سبز", "۴۴۰ هزار"], ["بستهٔ کامل روتین", "با ۱۵٪ تخفیف", "۱٫۱۸ میلیون"]] },
    people: ["ش", "م", "آ"],
    band: "۱۰٪ تخفیف اولین خرید برای اعضای جدید",
  },
  realestate: {
    label: "املاک و مشاوره", icon: Home, name: "بام‌نگار", headline: "خانه‌ای که منتظرش بودید",
    subline: "فایل‌های منتخب خرید و اجاره با بازدید هماهنگ‌شده، قیمت شفاف و همراهی تا روز قرارداد.",
    cta: "جست‌وجوی ملک", secondary: "مشاوره رایگان", nav: ["خرید", "اجاره", "مشاوران"], eyebrow: "املاک منتخب شمال شهر", accent: "#c8975a", layout: "cover", surface: "dark",
    images: [
      { src: "/demos/cartoon/realestate-hero.webp", label: "ویلا", position: "25% 50%" },
      { src: "/demos/cartoon/realestate-2.webp", label: "نشیمن", position: "50% 50%" },
      { src: "/demos/cartoon/realestate-3.webp", label: "آپارتمان", position: "50% 50%" },
    ],
    badge: { value: "۳۲۰+", label: "فایل فعال" },
    stats: [["۱۵ سال", "سابقه"], ["۲٬۴۰۰", "قرارداد موفق"], ["۱۸", "مشاور متخصص"]],
    cards: [
      { icon: MapPin, title: "محله‌شناسی", text: "قیمت، دسترسی و آیندهٔ هر محله را بدانید." },
      { icon: KeyRound, title: "بازدید هماهنگ", text: "زمان بازدید را آنلاین انتخاب کنید." },
      { icon: ShieldCheck, title: "قرارداد امن", text: "بررسی حقوقی پیش از امضا." },
    ],
    itemsTitle: "فایل‌های ویژه",
    items: [
      { title: "پنت‌هاوس ۲۱۰ متری", meta: "الهیه • ۳ خواب", price: "۸۵ میلیارد" },
      { title: "ویلای باغ‌دار", meta: "لواسان • ۵۰۰ متر", price: "۱۲۰ میلیارد" },
      { title: "آپارتمان نوساز", meta: "زعفرانیه • ۲ خواب", price: "۴۲ میلیارد" },
    ],
    quote: { text: "از اولین بازدید تا تحویل کلید، همه‌چیز شفاف و بی‌دغدغه پیش رفت.", by: "خریدار پنت‌هاوس" },
    why: "مشاوره‌ای که از بازدید تا قرارداد کنار شماست", search: "جست‌وجوی ملک",
    feature: { eyebrow: "محله‌ها", title: "قیمت متوسط هر متر", text: "برآورد دفتر از معامله‌های سه ماه اخیر.", rows: [["الهیه", "آپارتمان نوساز", "۲۱۰ میلیون"], ["زعفرانیه", "برج و ویلا", "۱۸۵ میلیون"], ["ونک", "آپارتمان اداری و مسکونی", "۱۴۰ میلیون"], ["پونک", "آپارتمان خانوادگی", "۸۵ میلیون"]] },
    people: ["ح", "ز", "ب"],
    band: "ملک خود را برای فروش یا اجاره ثبت کنید",
  },
  hotel: {
    label: "هتل و اقامتگاه", icon: BedDouble, name: "بادگیر", headline: "چند روز دور از شتاب",
    subline: "اقامتگاه بوتیک در دل کویر؛ اتاق‌های خشتی، استخر زیر آسمان پرستاره و صبحانهٔ محلی.",
    cta: "رزرو اقامت", secondary: "اتاق‌ها", nav: ["اتاق‌ها", "تجربه‌ها", "گالری"], eyebrow: "اقامتگاه بوتیک کویری", accent: "#d9825b", layout: "cover", surface: "warm",
    images: [
      { src: "/demos/cartoon/hotel-hero.webp", label: "اقامتگاه", position: "25% 50%" },
      { src: "/demos/cartoon/hotel-2.webp", label: "سوئیت", position: "50% 50%" },
      { src: "/demos/cartoon/hotel-3.webp", label: "شب کویر", position: "50% 50%" },
    ],
    badge: { value: "۹٫۶", label: "امتیاز مسافران" },
    stats: [["۱۴", "سوئیت خشتی"], ["۳", "تور کویرگردی"], ["۲۴/۷", "پذیرش"]],
    cards: [
      { icon: Mountain, title: "تور کویر", text: "شب‌گردی، رصد ستاره و غروب روی تپه‌ها." },
      { icon: Waves, title: "استخر و حمام", text: "آرامش بعد از یک روز گرم و طولانی." },
      { icon: Sparkles, title: "صبحانهٔ محلی", text: "نان تازه، عسل و مربای خانگی." },
    ],
    itemsTitle: "اتاق‌ها و سوئیت‌ها",
    items: [
      { title: "سوئیت بادگیر", meta: "۲ نفر • حیاط خصوصی", price: "۴٫۲ میلیون" },
      { title: "اتاق گنبدی", meta: "۲ نفر • رو به استخر", price: "۳٫۱ میلیون" },
      { title: "خانهٔ خانوادگی", meta: "۴ نفر • دو اتاق", price: "۶٫۸ میلیون" },
    ],
    quote: { text: "سکوت شب کویر و مهمان‌نوازی‌شان را هیچ‌وقت فراموش نمی‌کنیم.", by: "مسافر از تهران" },
    why: "اقامتی آرام در دل کویر", search: "بررسی اتاق خالی",
    feature: { eyebrow: "برنامهٔ اقامت", title: "یک روز در بادگیر", text: "پیشنهاد ما برای اولین روز سفر؛ همه‌چیز اختیاری است.", rows: [["۷:۳۰", "صبحانهٔ محلی در حیاط", "رایگان"], ["۱۷:۰۰", "پیاده‌روی تا تپه‌های شنی", "با راهنما"], ["۱۹:۳۰", "شام زیر آسمان کویر", "رزرو قبلی"], ["۲۱:۰۰", "ستاره‌نگری روی بام", "رایگان"]] },
    people: ["پ", "ع", "ل"],
    band: "تاریخ سفرتان را انتخاب کنید",
  },
  fitness: {
    label: "باشگاه و مربیگری", icon: Dumbbell, name: "تمپو", headline: "قوی‌تر از دیروز، با برنامهٔ خودت",
    subline: "برنامهٔ تمرین و تغذیهٔ شخصی، پیگیری هفتگی با مربی و اپلیکیشن ثبت پیشرفت.",
    cta: "شروع برنامه", secondary: "پلن‌ها", nav: ["برنامه‌ها", "مربیان", "نتایج"], eyebrow: "مربیگری حضوری و آنلاین", accent: "#ff5a4e", layout: "split", surface: "dark",
    images: [
      { src: "/demos/cartoon/fitness-hero.webp", label: "تمرین", position: "18% 50%" },
      { src: "/demos/cartoon/fitness-2.webp", label: "مربی", position: "50% 50%" },
      { src: "/demos/cartoon/fitness-3.webp", label: "پیشرفت", position: "50% 50%" },
    ],
    badge: { value: "−۸ کیلو", label: "میانگین ۱۲ هفته" },
    stats: [["۹۰۰+", "شاگرد فعال"], ["۱۲ هفته", "برنامهٔ تحول"], ["۴٫۹", "رضایت"]],
    cards: [
      { icon: Activity, title: "برنامهٔ شخصی", text: "متناسب با هدف، زمان و بدن تو." },
      { icon: Timer, title: "پیگیری هفتگی", text: "گزارش پیشرفت و اصلاح برنامه." },
      { icon: Package, title: "تغذیهٔ هوشمند", text: "رژیم واقع‌بینانه و قابل‌اجرا." },
    ],
    itemsTitle: "پلن‌های تمرینی",
    items: [
      { title: "پلن شروع", meta: "۴ هفته • آنلاین", price: "۹۰۰ هزار" },
      { title: "پلن تحول", meta: "۱۲ هفته • آنلاین + حضوری", price: "۳٫۴ میلیون" },
      { title: "مربی اختصاصی", meta: "جلسات حضوری", price: "تماس" },
    ],
    quote: { text: "برای اولین بار برنامه‌ای داشتم که با زندگی‌ام جور بود و ادامه‌اش دادم.", by: "شاگرد پلن تحول" },
    why: "برنامه‌ای که با زندگی‌ات جور است", search: "پیدا کردن پلن",
    feature: { eyebrow: "برنامهٔ کلاس‌ها", title: "این هفته در سالن", text: "ظرفیت هر کلاس ۱۲ نفر است؛ رزرو از اپ یا سایت.", rows: [["شنبه ۱۸:۰۰", "قدرتی کل بدن", "۳ جای خالی"], ["یکشنبه ۷:۰۰", "هوازی و تحرک", "۵ جای خالی"], ["دوشنبه ۱۹:۰۰", "اینتروال شدید", "تکمیل"], ["چهارشنبه ۱۸:۳۰", "کشش و تنفس", "۸ جای خالی"]] },
    people: ["ف", "ا", "ن"],
    band: "جلسهٔ مشاورهٔ اول رایگان است",
  },
  beauty: {
    label: "سالن زیبایی و اسپا", icon: Scissors, name: "ماه‌بانو", headline: "زمانی برای خودت، با دقت و آرامش",
    subline: "خدمات مو، پوست، ناخن و اسپا با متخصصان باتجربه؛ نوبت آنلاین، استریل کامل ابزار و محصولات اصل.",
    cta: "رزرو نوبت", secondary: "منوی خدمات", nav: ["خدمات", "متخصصان", "کارت هدیه"], eyebrow: "سالن زیبایی و اسپای بانوان", accent: "#c98b8b", layout: "split", surface: "warm",
    images: [
      { src: "/demos/cartoon/beauty-hero.webp", label: "سالن", position: "18% 50%" },
      { src: "/demos/cartoon/beauty-2.webp", label: "اسپا", position: "50% 50%" },
      { src: "/demos/cartoon/beauty-3.webp", label: "ناخن", position: "50% 50%" },
    ],
    badge: { value: "استریل کامل", label: "ابزار یک‌بارمصرف" },
    stats: [["۱۷", "خدمت تخصصی"], ["۴", "متخصص"], ["۷ روز", "ترمیم رایگان"]],
    cards: [
      { icon: Sparkles, title: "متخصص هر خدمت", text: "رنگ، پوست و ناخن، هر کدام با کارشناس خودش." },
      { icon: ShieldCheck, title: "بهداشت سخت‌گیرانه", text: "اتوکلاو، حوله و سوهان یک‌بارمصرف برای هر نفر." },
      { icon: CalendarCheck, title: "نوبت دقیق", text: "زمان هر خدمت از قبل معلوم است؛ بدون انتظار." },
    ],
    itemsTitle: "خدمات محبوب",
    items: [
      { title: "رنگ و لایت مو", meta: "۳ ساعت • متخصص رنگ", price: "از ۲٫۸ میلیون" },
      { title: "پاکسازی و آبرسانی پوست", meta: "۷۵ دقیقه", price: "۱٫۲ میلیون" },
      { title: "مانیکور و کاشت ناخن", meta: "۹۰ دقیقه", price: "۹۵۰ هزار" },
    ],
    quote: { text: "هر نوبت با مشاورهٔ کوتاه شروع می‌شود تا نتیجه دقیقاً همانی باشد که می‌خواهید.", by: "قول ماه‌بانو" },
    why: "آرامش، بهداشت و دقت در یک جا", search: "دیدن زمان‌های خالی",
    feature: { eyebrow: "کارت هدیه", title: "یک هدیهٔ آرام", text: "کارت هدیه با مبلغ دلخواه، یک سال اعتبار.", rows: [["کارت گل‌سرخی", "مبلغ دلخواه", "از ۵۰۰ هزار"], ["روز اسپا", "ماساژ و پاکسازی", "۲٫۴ میلیون"], ["بستهٔ عروس", "مو، پوست و ناخن", "تماس"], ["ترمیم رایگان", "تا ۷ روز بعد", "رایگان"]] },
    people: ["م", "ن", "س"],
    band: "اولین نوبت خود را آنلاین رزرو کنید",
  },
  law: {
    label: "دفتر وکالت", icon: Scale, name: "دادآور", headline: "پیش از هر تصمیم، مشورت درست",
    subline: "مشاوره و وکالت در امور خانواده، ملکی، تجاری و قراردادها؛ با قرارداد کتبی حق‌الوکاله و گزارش مرحله‌به‌مرحله.",
    cta: "درخواست مشاوره", secondary: "حوزه‌های کاری", nav: ["حوزه‌ها", "وکلا", "مقالات"], eyebrow: "مؤسسهٔ حقوقی و دفتر وکالت", accent: "#b8925a", layout: "cover", surface: "light",
    images: [
      { src: "/demos/cartoon/law-hero.webp", label: "دفتر", position: "25% 50%" },
      { src: "/demos/cartoon/law-2.webp", label: "اتاق جلسه", position: "50% 50%" },
      { src: "/demos/cartoon/law-3.webp", label: "قرارداد", position: "50% 50%" },
    ],
    badge: { value: "۴۵ دقیقه", label: "جلسهٔ مشاورهٔ اول" },
    stats: [["۶", "حوزهٔ تخصصی"], ["۲۴ ساعت", "پاسخ به درخواست"], ["کتبی", "قرارداد حق‌الوکاله"]],
    cards: [
      { icon: Lock, title: "محرمانگی کامل", text: "اطلاعات پرونده فقط نزد وکیل مسئول می‌ماند." },
      { icon: FileSignature, title: "قرارداد شفاف", text: "هزینه و مراحل کار پیش از شروع، کتبی." },
      { icon: Clock, title: "گزارش منظم", text: "بعد از هر جلسه یا اقدام، خبرتان می‌کنیم." },
    ],
    itemsTitle: "خدمات حقوقی",
    items: [
      { title: "مشاورهٔ حضوری یا آنلاین", meta: "۴۵ دقیقه", price: "۱٫۵ میلیون" },
      { title: "تنظیم و بررسی قرارداد", meta: "تجاری و ملکی", price: "از ۴ میلیون" },
      { title: "وکالت دعاوی خانواده", meta: "مهریه، حضانت، طلاق توافقی", price: "پس از مشاوره" },
    ],
    quote: { text: "ما نتیجهٔ پرونده را وعده نمی‌دهیم؛ مسیر، هزینه و ریسک را از روز اول روشن می‌گوییم.", by: "اصول کار دادآور" },
    why: "حرفهٔ ما، روشن کردن مسیر است", search: "تعیین وقت مشاوره",
    feature: { eyebrow: "مسیر کار", title: "از اولین تماس تا نتیجه", text: "چهار قدم ساده؛ در هر مرحله می‌دانید کجای کار هستید.", rows: [["۱. درخواست مشاوره", "فرم کوتاه آنلاین", "۵ دقیقه"], ["۲. جلسهٔ بررسی", "حضوری، تلفنی یا آنلاین", "۴۵ دقیقه"], ["۳. قرارداد", "هزینه و مراحل کتبی", "همان هفته"], ["۴. پیگیری", "گزارش هر اقدام", "تا پایان کار"]] },
    people: ["د", "ر", "ک"],
    band: "سؤال حقوقی دارید؟ وقت مشاوره بگیرید",
  },
  interior: {
    label: "طراحی داخلی", icon: Sofa, name: "کاشانه", headline: "خانه‌ای که شبیه شما باشد",
    subline: "طراحی و اجرای فضاهای مسکونی و تجاری؛ از ایدهٔ اول و انتخاب متریال تا تحویل کلید، با زمان‌بندی کتبی.",
    cta: "درخواست مشاوره", secondary: "نمونه‌کارها", nav: ["پروژه‌ها", "خدمات", "برآورد هزینه"], eyebrow: "استودیو معماری و طراحی داخلی", accent: "#c4673f", layout: "editorial", surface: "warm",
    images: [
      { src: "/demos/cartoon/interior-hero.webp", label: "نشیمن", position: "25% 50%" },
      { src: "/demos/cartoon/interior-2.webp", label: "میز طراحی", position: "50% 50%" },
      { src: "/demos/cartoon/interior-3.webp", label: "آشپزخانه", position: "50% 50%" },
    ],
    badge: { value: "۱۲ ماه", label: "پشتیبانی پس از تحویل" },
    stats: [["۵ مرحله", "از ایده تا اجرا"], ["۳ بعدی", "پیش از اجرا ببینید"], ["کتبی", "زمان‌بندی پروژه"]],
    cards: [
      { icon: Palette, title: "سبک شخصی", text: "طرحی که از سلیقه و روزمرهٔ شما می‌آید." },
      { icon: Ruler, title: "نقشهٔ دقیق", text: "نقشه‌های اجرایی که مال خود شماست." },
      { icon: Hammer, title: "اجرای مرحله‌ای", text: "پرداخت و تحویل در مرحله‌های مشخص." },
    ],
    itemsTitle: "خدمات استودیو",
    items: [
      { title: "طراحی داخلی آپارتمان", meta: "طرح، متریال و نورپردازی", price: "از ۹۰۰ هزار/متر" },
      { title: "بازسازی کامل", meta: "طراحی و اجرا", price: "پس از بازدید" },
      { title: "طراحی کافه و فروشگاه", meta: "هویت فضا و اجرا", price: "پس از بازدید" },
    ],
    quote: { text: "قبل از هر خط، زندگی شما را می‌شنویم؛ طرح خوب از عادت‌های روزمره شروع می‌شود.", by: "روش کار کاشانه" },
    why: "از ایدهٔ اول تا تحویل کلید", search: "برآورد هزینه",
    feature: { eyebrow: "مسیر پروژه", title: "پنج قدم تا خانهٔ تازه", text: "هر مرحله تحویل‌دادنی و زمان مشخص دارد.", rows: [["بازدید و گفت‌وگو", "شناخت فضا و نیاز", "۱ هفته"], ["طرح اولیه", "چیدمان و مودبورد", "۲ هفته"], ["طرح سه‌بعدی", "متریال و نور", "۳ هفته"], ["اجرا و تحویل", "نظارت کامل", "طبق قرارداد"]] },
    people: ["ک", "ش", "آ"],
    band: "فضای خود را برای ما توصیف کنید",
  },
  education: {
    label: "آموزشگاه و آموزش آنلاین", icon: GraduationCap, name: "پویش", headline: "زبان جدید، با برنامه‌ای که پیش می‌رود",
    subline: "کلاس‌های زبان انگلیسی، آیلتس، آلمانی و برنامه‌نویسی کودکان؛ آنلاین یا حضوری، با تعیین سطح رایگان.",
    cta: "ثبت‌نام", secondary: "تعیین سطح رایگان", nav: ["دوره‌ها", "برنامهٔ کلاس", "اساتید"], eyebrow: "آموزشگاه زبان و دوره‌های آنلاین", accent: "#2f8a8f", layout: "split", surface: "light",
    images: [
      { src: "/demos/cartoon/education-hero.webp", label: "مطالعه", position: "18% 50%" },
      { src: "/demos/cartoon/education-2.webp", label: "کلاس", position: "50% 50%" },
      { src: "/demos/cartoon/education-3.webp", label: "ابزار", position: "50% 50%" },
    ],
    badge: { value: "۸ نفر", label: "حداکثر هر کلاس" },
    stats: [["۹", "دورهٔ فعال"], ["۸ نفر", "ظرفیت هر کلاس"], ["۳ قسط", "بدون سود"]],
    cards: [
      { icon: Languages, title: "کلاس‌های کوچک", text: "هر زبان‌آموز در هر جلسه چند بار صحبت می‌کند." },
      { icon: Laptop, title: "آنلاین یا حضوری", text: "یک بار در ترم، رایگان جابه‌جا شوید." },
      { icon: BookOpen, title: "جلسهٔ جبرانی", text: "با ۴۸ ساعت خبر، جلسه را جبران کنید." },
    ],
    itemsTitle: "دوره‌های این ترم",
    items: [
      { title: "انگلیسی عمومی B1", meta: "۲۰ جلسه • آنلاین", price: "۴٫۲ میلیون" },
      { title: "آمادگی آیلتس", meta: "۱۶ جلسه • حضوری", price: "۶٫۸ میلیون" },
      { title: "برنامه‌نویسی کودکان", meta: "۱۲ جلسه • ۸ تا ۱۲ سال", price: "۳٫۵ میلیون" },
    ],
    quote: { text: "تا پایان جلسهٔ دوم اگر کلاس مناسبتان نبود، کل شهریه برمی‌گردد.", by: "تعهد پویش" },
    why: "یادگیری‌ای که ادامه پیدا می‌کند", search: "پیدا کردن دوره",
    feature: { eyebrow: "برنامهٔ هفته", title: "کلاس‌های این هفته", text: "زمان‌ها به وقت تهران؛ کلاس‌های آنلاین ضبط هم می‌شوند.", rows: [["شنبه ۱۸:۰۰", "انگلیسی B1 • آنلاین", "۲ جای خالی"], ["یکشنبه ۱۷:۰۰", "برنامه‌نویسی کودکان", "۴ جای خالی"], ["دوشنبه ۱۹:۳۰", "آمادگی آیلتس", "تکمیل"], ["چهارشنبه ۱۸:۰۰", "آلمانی A1", "۵ جای خالی"]] },
    people: ["پ", "ر", "ه"],
    band: "تعیین سطح رایگان؛ از همین امروز",
  },
};

export const businessOrder: Business[] = ["restaurant", "clinic", "shop", "realestate", "hotel", "fitness", "beauty", "law", "interior", "education"];

export const accentPresets = ["#e0a15a", "#1f8f84", "#8c6a4a", "#c8975a", "#d9825b", "#ff5a4e", "#6c5ce7", "#2f6fed", "#e84393", "#111827"];

export const layoutLabels: Record<HeroLayout, string> = { cover: "تمام‌تصویر", split: "دو ستونه", editorial: "مجله‌ای" };
export const surfaceLabels: Record<Surface, string> = { light: "روشن", warm: "گرم", dark: "تیره" };
export const cornerLabels: Record<Corners, string> = { sharp: "تیز", soft: "نرم", round: "گرد" };
