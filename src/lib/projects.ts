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
  /** Employer in resume.ts this project was built at; the case study shows that job's period as its timeline. */
  org?: string;
  /** 1200×630 social preview (Open Graph / Twitter). */
  ogImage?: string;
  /**
   * Measured results, to be filled in by the owner only (e.g. { value: "40%", label: { fa, en, fr, ar } }).
   * The "Outcomes" block stays hidden while this is empty. Never put estimates here.
   */
  outcomes?: { value: string; label: { fa: string; en: string; fr: string; ar: string } }[];
};

export const projects: Project[] = [
  {
    slug: "asllmarket",
    name: "AsllMarket",
    url: "https://asllmarket.com/",
    urlLabel: "asllmarket.com",
    links: [
      { url: "https://asllmarket.com/", label: "asllmarket.com", note: "نسخه‌ی بین‌المللی برای خریداران خارجی" },
      { url: "https://asllmarket.ir/", label: "asllmarket.ir", note: "نسخه‌ی فارسی برای تأمین‌کنندگان و بازار داخلی ایران" },
    ],
    image: { src: "/work/asllmarket.webp", alt: "صفحه‌ی اصلی AsllMarket: جست‌وجوی محصول و تأمین‌کننده، دسته‌بندی‌ها و پیام پرداخت امانی" },
    role: "توسعه و راه‌اندازی بک‌اند، زیرساخت و امکانات هوش مصنوعی",
    summary: "بازارگاه B2B صادراتی که خریداران خارجی را مستقیم به تولیدکنندگان و صادرکنندگان ایرانی وصل می‌کند؛ از درخواست قیمت و گفت‌وگو تا پرداخت امانی. دو سایت دارد: asllmarket.com برای خریداران خارجی و asllmarket.ir برای تأمین‌کنندگان ایرانی.",
    problem: "خرید عمده از ایران برای خریدار خارجی سخت است: پیدا کردن تأمین‌کننده‌ی معتبر، زبان مشترک و پرداخت امن. AsllMarket این سه مشکل را در یک پلتفرم حل می‌کند.",
    built: [
      "پرداخت امانی (Secure Pay): مبلغ تا تأیید دریافت کالا نگه داشته می‌شود و فرایند اختلاف دارد.",
      "ترجمه‌ی خودکار با هوش مصنوعی، همراه با اعتبارسنجی خروجی و پیگیری خطاها، برای محتوای چندزبانه.",
      "جست‌وجوی محصول و تأمین‌کننده و ابزار پیدا کردن مشتری.",
      "درخواست خرید (RFQ)، گفت‌وگوی داخلی با پنهان ماندن اطلاعات تماس، و راهنماهای خرید محصول.",
      "استقرار و نگهداری روی سرورهایی که خودم اداره می‌کنم.",
    ],
    seo: [
      "صفحه‌ها سمت سرور رندر می‌شوند؛ موتور جست‌وجو متن کامل، محصولات و لینک‌ها را بدون اجرای جاوااسکریپت می‌بیند.",
      "عنوان و توضیح متا بر اساس کلمات کلیدی واقعی خریداران (مثل زعفران، خرما، پسته و فرش)، به‌همراه canonical و تگ‌های Open Graph برای اشتراک‌گذاری.",
      "بیش از ۱۵ صفحه‌ی راهنمای خرید محصول (/buy/…) و بلاگ و راهنمای واردکنندگان برای گرفتن جست‌وجوهای «خرید از ایران».",
      "رابط کاربری به پنج زبان (انگلیسی، عربی، روسی، چینی و فارسی) برای خریداران کشورهای مختلف.",
      "سایت فارسی asllmarket.ir با مقاله‌های آموزشی و صفحه‌های اعتمادساز (مثل «اصل مارکت چیست» و بررسی اعتبار) برای جذب تأمین‌کننده از گوگل.",
      "پایش با Google Search Console و Google Analytics و اجرای کمپین‌های Google Ads و تبلیغات تلگرام.",
    ],
    architecture: ["رابط چندزبانه", "API با Go", "PostgreSQL", "سرویس ترجمه‌ی LLM", "Docker روی سرور اختصاصی"],
    stack: ["Go", "PostgreSQL", "LLM", "Docker", "Linux"],
    status: "در حال اجرا (Production)",
    org: "DataPd",
    ogImage: "/work/og-asllmarket.jpg",
    outcomes: [],
  },
  {
    slug: "vitmeet",
    name: "VitMeet",
    url: "https://vitmeet.ir/",
    urlLabel: "vitmeet.ir",
    role: "ساخت کامل محصول: اپلیکیشن، پنل مدیریت و پنل پایش",
    summary: "دستیار هوش مصنوعی شبیه ChatGPT که همه‌چیزش محلی اجرا می‌شود: مدل‌های زبانی روی سرورهای خود مجموعه اجرا می‌شوند و داده بیرون نمی‌رود. از صفر تا انتشار ساختم و همراه پنل مدیریت و پنل پایش، در محیط واقعی نگهداری می‌کنم.",
    problem: "سازمان‌ها می‌خواهند مثل ChatGPT از هوش مصنوعی استفاده کنند، ولی نمی‌توانند داده‌هایشان را به سرویس خارجی بفرستند یا به آن وابسته باشند. VitMeet همان تجربه‌ی گفت‌وگو را با مدل‌هایی می‌دهد که کاملاً روی زیرساخت خود مجموعه اجرا می‌شوند.",
    built: [
      "اپلیکیشن چت با React و بک‌اند اختصاصی: گفت‌وگو با هوش مصنوعی، تاریخچه‌ی گفت‌وگوها و حساب کاربری.",
      "پنل مدیریت کامل برای اداره‌ی کاربران، داده و تنظیمات.",
      "پنل پایش برای دیدن وضعیت سرویس‌ها و پیدا کردن خطا پیش از کاربر.",
      "سرویس تولید سند (PDF، Word، Excel و PowerPoint) و سرویس داخلی جست‌وجوی وب.",
      "درگاه هوش مصنوعی سازگار با OpenAI که مدل‌ها را به‌صورت محلی روی سرورهای GPU با vLLM اجرا می‌کند.",
    ],
    architecture: ["اپلیکیشن React", "بک‌اند و API", "درگاه هوش مصنوعی", "سرویس تولید سند", "پنل مدیریت و پایش"],
    stack: ["React", "TypeScript", "ASP.NET Core", "Python", "vLLM", "Prometheus"],
    status: "در حال اجرا (Production)",
    org: "DataPd",
    ogImage: "/work/og-vitmeet.jpg",
    outcomes: [],
  },
];

export const getProject = (slug: string) => projects.find(p => p.slug === slug);
