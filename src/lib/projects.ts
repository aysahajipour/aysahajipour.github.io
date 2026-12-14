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
  image?: { src: string; alt: string };
  role: string;
  summary: string;
  problem: string;
  built: string[];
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
    role: "توسعه و راه‌اندازی بک‌اند، زیرساخت و امکانات هوش مصنوعی",
    summary: "بازارگاه B2B صادراتی که خریداران خارجی را مستقیم به تولیدکنندگان و صادرکنندگان ایرانی وصل می‌کند؛ از درخواست قیمت و گفت‌وگو تا پرداخت امانی.",
    problem: "خرید عمده از ایران برای خریدار خارجی سخت است: پیدا کردن تأمین‌کنندهٔ معتبر، زبان مشترک و پرداخت امن. AsllMarket این سه مشکل را در یک پلتفرم حل می‌کند.",
    built: [
      "پرداخت امانی (Secure Pay): مبلغ تا تأیید دریافت کالا نگه داشته می‌شود و فرایند اختلاف دارد.",
      "ترجمهٔ خودکار با هوش مصنوعی، همراه با اعتبارسنجی خروجی و پیگیری خطاها، برای محتوای چندزبانه.",
      "جست‌وجوی محصول و تأمین‌کننده و ابزار پیدا کردن مشتری.",
      "درخواست خرید (RFQ)، گفت‌وگوی داخلی با پنهان ماندن اطلاعات تماس، و راهنماهای خرید محصول.",
      "استقرار و نگهداری روی سرورهایی که خودم اداره می‌کنم.",
    ],
    architecture: ["رابط چندزبانه", "API با Go", "PostgreSQL", "سرویس ترجمهٔ LLM", "Docker روی سرور اختصاصی"],
    stack: ["Go", "PostgreSQL", "LLM", "Docker", "Linux"],
    status: "در حال اجرا (Production)",
  },
  {
    slug: "vitmeet",
    name: "VitMeet",
    role: "دستیار هوش مصنوعی شبیه ChatGPT، کاملاً لوکال؛ ساخت اپلیکیشن، پنل مدیریت و پنل پایش",
    summary: "دستیار هوش مصنوعی‌ای شبیه ChatGPT که همه‌چیزش لوکال است: مدل‌های زبانی روی سرورهای خودمان اجرا می‌شوند و داده‌ها از سازمان بیرون نمی‌رود. از صفر تا انتشار ساختم و هنوز در محیط واقعی اجرا و نگهداری می‌کنم.",
    problem: "خیلی از سازمان‌ها چت‌بات هوش مصنوعی می‌خواهند اما نمی‌توانند داده‌هایشان را به سرویس‌های خارجی بفرستند. VitMeet همان تجربهٔ ChatGPT را روی زیرساخت خودِ سازمان می‌دهد، همراه با پنل مدیریت کاربران و پنل پایش سلامت سرویس‌ها.",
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
