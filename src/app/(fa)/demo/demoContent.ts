import type { LucideIcon } from "lucide-react";
import { Activity, BedDouble, CalendarCheck, ChefHat, Dumbbell, Gem, HeartPulse, Home, KeyRound, Leaf, MapPin, Mountain, Package, ShieldCheck, ShoppingBag, Sparkles, Stethoscope, Timer, Truck, UtensilsCrossed, Waves, Wine } from "lucide-react";

export type Business = "restaurant" | "clinic" | "shop" | "realestate" | "hotel" | "fitness";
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
};

export const businessOrder: Business[] = ["restaurant", "clinic", "shop", "realestate", "hotel", "fitness"];

export const accentPresets = ["#e0a15a", "#1f8f84", "#8c6a4a", "#c8975a", "#d9825b", "#ff5a4e", "#6c5ce7", "#2f6fed", "#e84393", "#111827"];

export const layoutLabels: Record<HeroLayout, string> = { cover: "تمام‌تصویر", split: "دو ستونه", editorial: "مجله‌ای" };
export const surfaceLabels: Record<Surface, string> = { light: "روشن", warm: "گرم", dark: "تیره" };
export const cornerLabels: Record<Corners, string> = { sharp: "تیز", soft: "نرم", round: "گرد" };
