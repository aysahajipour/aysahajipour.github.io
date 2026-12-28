import type { Business } from "@/lib/demos";
import { LANG } from "@/i18n/edition";
import { startingPrice, type PackageId } from "@/lib/packages";

// What an order says is kept in the database in Persian, whatever language it was sent in, so the admin panel reads
// one language and a customer can change theirs. `shown` gives the same words in the language of the page.

/* keep-persian */
export const projectTypes = [
  "سایت معرفی کسب‌وکار",
  "فروشگاه آنلاین",
  "سایت رزرو یا نوبت‌دهی",
  "وب‌اپلیکیشن یا پنل اختصاصی",
  "اتصال هوش مصنوعی یا چت‌بات",
  "بازطراحی سایت فعلی",
  "هنوز مطمئن نیستم",
] as const;

/* keep-persian */
const PACKAGE_VALUES = ["صفحهٔ معرفی", "سایت کامل کسب‌وکار", "سایت + سیستم آنلاین"] as const;
/** `id` is the stored value, the rest is for the page. */
export const orderPackages = [
  { id: PACKAGE_VALUES[0], text: `یک صفحهٔ کامل با فرم تماس و نقشه؛ از ${startingPrice("landing", LANG)}`, tag: "شروع سریع" },
  { id: PACKAGE_VALUES[1], text: `چند صفحه، گالری، تماس و پنل ویرایش محتوا؛ از ${startingPrice("business", LANG)}`, tag: "پیشنهادی" },
  { id: PACKAGE_VALUES[2], text: `رزرو، فروشگاه یا پرداخت آنلاین با پنل مدیریت؛ از ${startingPrice("platform", LANG)}`, tag: "کامل‌ترین" },
];
/** The stored value of a package from packages.ts. */
export const packageValue = (id: PackageId) => PACKAGE_VALUES[["landing", "business", "platform"].indexOf(id)];

/* keep-persian */
export const orderFeatures = ["فرم تماس", "رزرو یا نوبت", "فروش و پرداخت آنلاین", "حساب کاربری", "پنل مدیریت", "وبلاگ", "چندزبانه", "سئو و سرعت", "چت‌بات هوش مصنوعی", "اتصال به اینستاگرام"];
/* keep-persian */
export const orderBudgets = ["پس از بررسی مشخص شود", "کمتر از ۴۰ میلیون تومان", "۴۰ تا ۸۰ میلیون تومان", "۸۰ تا ۱۲۰ میلیون تومان", "بیش از ۱۲۰ میلیون تومان"];
/* keep-persian */
export const orderTimelines = ["با هم تعیین کنیم", "در اولین فرصت", "تا یک ماه آینده", "یک تا سه ماه آینده"];
/* keep-persian */
export const contactMethods = ["پیام در همین پنل", "واتساپ", "تماس تلفنی", "تلگرام", "ایمیل"];

/* keep-persian: what each kind of business usually asks for, in the demo builder */
export const featureSets: Record<Business, string[]> = {
  restaurant: ["منوی آنلاین با عکس", "رزرو میز", "سفارش آنلاین غذا", "گالری فضا", "نقشه و مسیر", "باشگاه مشتریان"],
  clinic: ["نوبت‌دهی آنلاین", "معرفی پزشکان", "یادآور پیامکی", "پرونده‌ی بیمار", "مقالات سلامت", "پرداخت آنلاین"],
  shop: ["سبد خرید و پرداخت", "مدیریت موجودی", "کد تخفیف", "پیگیری سفارش", "حساب کاربری", "اتصال به اینستاگرام"],
  realestate: ["جست‌وجوی پیشرفته فایل", "ثبت ملک توسط مالک", "نقشه‌ی فایل‌ها", "معرفی مشاوران", "درخواست بازدید", "پنل مشاور"],
  hotel: ["رزرو آنلاین اتاق", "تقویم ظرفیت", "پرداخت آنلاین", "گالری و تور مجازی", "نظرات مسافران", "چندزبانه"],
  fitness: ["ثبت‌نام در پلن‌ها", "پرداخت اشتراک", "پنل شاگرد", "برنامه‌ی تمرین آنلاین", "رزرو جلسه", "وبلاگ و ویدیو"],
  beauty: ["نوبت‌دهی آنلاین", "منوی خدمات و قیمت", "انتخاب متخصص", "کارت هدیه", "یادآور پیامکی", "پرداخت بیعانه"],
  law: ["فرم درخواست مشاوره", "تعیین وقت آنلاین", "معرفی وکلا", "مقالات حقوقی", "برآورد هزینه", "پرداخت آنلاین مشاوره"],
  interior: ["گالری پروژه‌ها", "برآورد هزینه", "تست سبک", "فرم درخواست بازدید", "معرفی متریال", "وبلاگ طراحی"],
  education: ["کاتالوگ دوره‌ها", "تعیین سطح آنلاین", "ثبت‌نام و پرداخت قسطی", "برنامه‌ی کلاس", "پنل زبان‌آموز", "کلاس آنلاین"],
};
/* keep-persian */
export const commonFeatures = ["چندزبانه", "سئو و سرعت", "چت‌بات هوش مصنوعی"];

/* filled-in: scripts/translate-app.mjs writes the stored words above and their translations here in the other languages. */
const labels: Record<string, string> = {};
/** A stored word of an order in the language of the page; anything the customer wrote stays as it is. */
export const shown = (value: string) => labels[value] ?? value;

export type OrderDraft = Partial<{ title: string; project_type: string; package: string; features: string[]; budget: string; details: string }>;
