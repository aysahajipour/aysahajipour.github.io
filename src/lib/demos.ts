import { LANG } from "@/i18n/edition";

/** The sample sites in public/showcase: what each one is for, in one plain sentence. The slug is also the id in the demo builder.
 *  `looks`: the three designs each one comes in (the same order as data-looks in its own page). */
export const demos = [
  { slug: "clinic", name: "کلینیک و مطب", does: "بیمار پزشک را انتخاب می‌کند و نوبت می‌گیرد.", looks: [{ name: "تپش", feel: "تیره و سه‌بعدی؛ اندام‌ها را می‌چرخانی" }, { name: "نوبت سریع", feel: "رنگی و سرراست؛ نوبت از همان بالا" }, { name: "آرامش", feel: "عکس بزرگ و خط نرم؛ آرام و مطمئن" }] },
  { slug: "shop", name: "فروشگاه", does: "مشتری محصول را می‌بیند و آنلاین می‌خرد.", looks: [{ name: "سنگ و آب", feel: "محصول سه‌بعدی وسط صفحه" }, { name: "قفسه‌ی رنگی", feel: "بنفش ملایم؛ قفسه‌ای که ورق می‌زنی" }, { name: "مجله", feel: "عکس و متن بزرگ، مثل مجله‌ی مد" }] },
  { slug: "restaurant", name: "رستوران و کافه", does: "مشتری منو را می‌بیند و میز رزرو می‌کند.", looks: [{ name: "آتش", feel: "شب، آتش و غذای داغ" }, { name: "دور سفره", feel: "رنگی و خودمانی؛ غذا را خودت می‌چینی" }, { name: "کاغذ منو", feel: "مثل منوی چاپی یک رستوران قدیمی" }] },
  { slug: "interior", name: "طراحی داخلی", does: "مشتری نمونه‌کارها را می‌بیند و هزینه را برآورد می‌کند.", looks: [{ name: "اتاق من", feel: "اتاق سه‌بعدی که رنگش را عوض می‌کنی" }, { name: "جعبه‌ی نمونه", feel: "سه نمونه‌ی متریال کنار هم" }, { name: "از خط تا خانه", feel: "طرح مدادی که خانه می‌شود" }] },
  { slug: "hotel", name: "هتل و اقامتگاه", does: "مسافر تاریخ و اتاق را انتخاب می‌کند و رزرو می‌کند.", looks: [{ name: "هزار ستاره", feel: "آسمان زنده‌ی کویر، از غروب تا نیمه‌شب" }, { name: "پنج در", feel: "پنج درِ رنگی که به اتاق‌ها باز می‌شوند" }, { name: "دیوار گلی", feel: "قوس خشتی و رنگ خاک" }] },
  { slug: "fitness", name: "باشگاه و مربی", does: "شاگرد برنامه‌ی مناسبش را پیدا می‌کند و شروع می‌کند.", looks: [{ name: "هالتر", feel: "هالتر سه‌بعدی؛ وزنه را خودت اضافه می‌کنی" }, { name: "تایمر", feel: "تایمر تمرین که واقعاً کار می‌کند" }, { name: "مجله", feel: "تیتر غول‌پیکر روی عکس" }] },
  { slug: "education", name: "آموزشگاه", does: "هنرجو تعیین سطح می‌شود و در دوره ثبت‌نام می‌کند.", looks: [{ name: "کره‌ی حرف‌ها", feel: "کره‌ی زنده از حرف و کلمه" }, { name: "کارت واژه", feel: "کارت‌های رنگی که برمی‌گردند" }, { name: "دفتر", feel: "ساده و خوانا، مثل یک دفتر تمیز" }] },
  { slug: "law", name: "دفتر وکالت", does: "موکل موضوعش را می‌گوید و وقت مشاوره می‌گیرد.", looks: [{ name: "ترازو", feel: "ترازوی برنجی سه‌بعدی با مدرک‌های تو" }, { name: "یک جمله", feel: "موکل کارش را در یک جمله می‌گوید" }, { name: "بند به بند", feel: "قرارداد روی میز با یادداشت وکیل" }] },
  { slug: "beauty", name: "سالن زیبایی", does: "مشتری خدمت و متخصص را انتخاب می‌کند و نوبت می‌گیرد.", looks: [{ name: "ابریشم", feel: "تیره و براق، پارچه‌ی زنده‌ی ابریشم" }, { name: "پالت", feel: "لاک‌ها رنگ کل سایت را عوض می‌کنند" }, { name: "حیاط", feel: "قوس و رنگ گلی ملایم؛ مثل یک اسپای آرام" }] },
  { slug: "realestate", name: "املاک", does: "خریدار ملک‌ها را می‌گردد و وقت بازدید می‌گیرد.", looks: [{ name: "برج شب", feel: "برج سه‌بعدی با آسانسور" }, { name: "نقشه‌ی شهر", feel: "ملک‌ها روی نقشه با قیمت" }, { name: "آلبوم", feel: "عکس تمام‌صفحه، از صبح تا شب" }] },
] as const;

export type Business = (typeof demos)[number]["slug"];
export const demoBySlug = (slug: string) => demos.find(d => d.slug === slug);
/** The folder of a sample in this language (scripts/translate-demos.mjs writes the others from the Persian one). */
export const sampleFolder = (slug: string) => (LANG === "fa" ? slug : `${slug}-${LANG}`);
export const demoSite = (slug: string, look?: number) => `/showcase/${sampleFolder(slug)}/index.html${look ? `?look=${look}` : ""}`;
/** A picture of one design: wide, or as a phone shows it (each also as .avif). */
export const lookShot = (slug: string, look: number, phone = false) => `/showcase/previews/${sampleFolder(slug)}-design-${look}${phone ? "-m" : ""}.webp`;
