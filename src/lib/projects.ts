/**
 * Real projects (case studies). Only facts that the owner has published
 * (GitHub profile, services page, the live product) belong here.
 * To add a screenshot: put a WebP in public/work/ and set `image`.
 */
export type Project = {
  slug: string;
  name: string;
  url?: string;
  urlLabel?: string;
  /** Extra public sites of the same product. */
  links?: { url: string; label: string; note: string }[];
  image?: { src: string; alt: string };
  role: string;
  summary: string;
  problem: string;
  built: string[];
  /** Search-engine and growth work, shown as its own section. */
  seo?: string[];
  architecture: string[];
  stack: string[];
  status: string;
};

export const projects: Project[] = [
  {
    slug: "asllmarket",
    name: "AsllMarket",
    url: "https://asllmarket.com/",
    urlLabel: "asllmarket.com",
    links: [
      { url: "https://asllmarket.com/", label: "asllmarket.com", note: "نسخهٔ بین‌المللی برای خریداران خارجی" },
      { url: "https://asllmarket.ir/", label: "asllmarket.ir", note: "نسخهٔ فارسی برای تأمین‌کنندگان و بازار داخلی ایران" },
    ],
    image: { src: "/work/asllmarket.webp", alt: "صفحهٔ اصلی AsllMarket: جست‌وجوی محصول و تأمین‌کننده، دسته‌بندی‌ها و پیام پرداخت امانی" },
    role: "توسعه و راه‌اندازی بک‌اند، زیرساخت و امکانات هوش مصنوعی",
    summary: "بازارگاه B2B صادراتی که خریداران خارجی را مستقیم به تولیدکنندگان و صادرکنندگان ایرانی وصل می‌کند؛ از درخواست قیمت و گفت‌وگو تا پرداخت امانی. دو سایت دارد: asllmarket.com برای خریداران خارجی و asllmarket.ir برای تأمین‌کنندگان ایرانی.",
    problem: "خرید عمده از ایران برای خریدار خارجی سخت است: پیدا کردن تأمین‌کنندهٔ معتبر، زبان مشترک و پرداخت امن. AsllMarket این سه مشکل را در یک پلتفرم حل می‌کند.",
    built: [
      "پرداخت امانی (Secure Pay): مبلغ تا تأیید دریافت کالا نگه داشته می‌شود و فرایند اختلاف دارد.",
      "ترجمهٔ خودکار با هوش مصنوعی، همراه با اعتبارسنجی خروجی و پیگیری خطاها، برای محتوای چندزبانه.",
      "جست‌وجوی محصول و تأمین‌کننده و ابزار پیدا کردن مشتری.",
      "درخواست خرید (RFQ)، گفت‌وگوی داخلی با پنهان ماندن اطلاعات تماس، و راهنماهای خرید محصول.",
      "استقرار و نگهداری روی سرورهایی که خودم اداره می‌کنم.",
    ],
    seo: [
      "صفحه‌ها سمت سرور رندر می‌شوند؛ موتور جست‌وجو متن کامل، محصولات و لینک‌ها را بدون اجرای جاوااسکریپت می‌بیند.",
      "عنوان و توضیح متا بر اساس کلمات کلیدی واقعی خریداران (مثل زعفران، خرما، پسته و فرش)، به‌همراه canonical و تگ‌های Open Graph برای اشتراک‌گذاری.",
      "بیش از ۱۵ صفحهٔ راهنمای خرید محصول (/buy/…) و بلاگ و راهنمای واردکنندگان برای گرفتن جست‌وجوهای «خرید از ایران».",
      "رابط کاربری به پنج زبان (انگلیسی، عربی، روسی، چینی و فارسی) برای خریداران کشورهای مختلف.",
      "سایت فارسی asllmarket.ir با مقاله‌های آموزشی و صفحه‌های اعتمادساز (مثل «اصل مارکت چیست» و بررسی اعتبار) برای جذب تأمین‌کننده از گوگل.",
      "پایش با Google Search Console و Google Analytics و اجرای کمپین‌های Google Ads و تبلیغات تلگرام.",
    ],
    architecture: ["رابط چندزبانه", "API با Go", "PostgreSQL", "سرویس ترجمهٔ LLM", "Docker روی سرور اختصاصی"],
    stack: ["Go", "PostgreSQL", "LLM", "Docker", "Linux"],
    status: "در حال اجرا (Production)",
  },
  {
    slug: "vitmeet",
    name: "VitMeet",
    url: "https://vitmeet.ir/",
    urlLabel: "vitmeet.ir",
    role: "ساخت کامل محصول: اپلیکیشن، پنل مدیریت و پنل پایش",
    summary: "محصولی که از صفر تا انتشار ساختم و هنوز در محیط واقعی اجرا و نگهداری می‌کنم؛ همراه با پنل مدیریت کامل و پنل پایش سرویس‌ها.",
    problem: "یک محصول واقعی فقط رابط کاربری نیست؛ تیم باید بتواند کاربران و محتوا را مدیریت کند و سلامت سرویس‌ها را ببیند. VitMeet از ابتدا با همین نگاه ساخته شد.",
    built: [
      "اپلیکیشن اصلی با React و بک‌اند اختصاصی.",
      "پنل مدیریت کامل برای ادارهٔ کاربران، داده و تنظیمات.",
      "پنل پایش برای دیدن وضعیت سرویس‌ها و پیدا کردن خطا پیش از کاربر.",
      "سرویس تولید سند (PDF، Word، Excel و PowerPoint) و سرویس داخلی جست‌وجوی وب.",
      "اتصال به درگاه هوش مصنوعی سازگار با OpenAI که روی سرورهای GPU با vLLM اجرا می‌شود.",
    ],
    architecture: ["اپلیکیشن React", "بک‌اند و API", "درگاه هوش مصنوعی", "سرویس تولید سند", "پنل مدیریت و پایش"],
    stack: ["React", "TypeScript", "ASP.NET Core", "Python", "vLLM", "Prometheus"],
    status: "در حال اجرا (Production)",
  },
];

export const getProject = (slug: string) => projects.find(p => p.slug === slug);
