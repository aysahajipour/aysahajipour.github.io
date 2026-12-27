export const site = {
  name: "آیسا حاجی‌پور",
  nameEn: "Aisa Hajipour",
  shortName: "limestack.dev",
  jobTitle: "توسعه‌دهندهٔ فول‌استک وب و هوش مصنوعی",
  tagline: "طراحی سایت و توسعه نرم‌افزار برای ایده‌های جدی",
  description:
    "طراحی سایت اختصاصی و وب‌اپلیکیشن با React و Next.js؛ توسعهٔ API، اتصال هوش مصنوعی، بهینه‌سازی سرعت و سئوی فنی برای کسب‌وکارها.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000",
  email: process.env.CONTACT_EMAIL || "aysahajipour2002@gmail.com",
  phone: "09352505353",
  phoneIntl: "+989352505353",
  github: "https://github.com/aysahajipour",
  karlancer: "https://www.karlancer.com/profile/932869",
  instagram: "https://www.instagram.com/limestack.dev/",
  telegram: process.env.NEXT_PUBLIC_TELEGRAM_URL || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/989352505353",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://www.linkedin.com/in/aisa-hajipour/",
  areaServed: ["ایران", "Remote"],
  languages: ["fa", "en", "fr"],
};

/** Public profiles that identify the same person (used by search engines and AI assistants). */
export const sameAs = [site.github, site.karlancer, site.linkedin, site.instagram, site.telegram].filter(Boolean);

export const services = [
  { name: "طراحی سایت اختصاصی", description: "سایت معرفی کسب‌وکار، واکنش‌گرا و سریع، با صفحه‌های هدفمند و مسیر روشن تماس یا خرید." },
  { name: "فروشگاه آنلاین و وب‌اپلیکیشن", description: "جریان خرید، رزرو یا نوبت‌دهی، پنل مدیریت و تعاملات کاربردی با React و Next.js." },
  { name: "توسعهٔ بک‌اند و API", description: "API، پایگاه داده، احراز هویت، اتصال درگاه پرداخت و سرویس‌های دیگر با Node.js، ASP.NET Core و Python." },
  { name: "اتصال هوش مصنوعی", description: "افزودن چت‌بات، جست‌وجوی هوشمند و خودکارسازی با مدل‌های زبانی به سایت یا محصول." },
  { name: "سرعت و سئوی فنی", description: "بهینه‌سازی Core Web Vitals، متادیتا، دادهٔ ساختاری، نقشهٔ سایت و نمایش موبایل." },
] as const;

export const faqs = [
  { q: "برای شروع پروژه چه اطلاعاتی لازم است؟", a: "نوع کسب‌وکار، هدف سایت، مخاطبان، امکانات ضروری و اگر دارید چند نمونهٔ بصری دلخواه. فرم خلاصهٔ پروژه برای جمع‌کردن همین اطلاعات ساخته شده است." },
  { q: "آیا سایت برای موبایل و سئو آماده می‌شود؟", a: "چیدمان پاسخ‌گو، ساختار معنایی صفحه، متادیتا و سرعت بارگذاری از آغاز طراحی بررسی می‌شوند. نتیجهٔ سئو به محتوا، رقابت و ادامهٔ فعالیت سایت هم وابسته است." },
  { q: "آیا می‌توانم قبل از سفارش، سبک سایت را ببینم؟", a: "بله. در دموساز، نوع کسب‌وکار و سبک بصری را انتخاب می‌کنی و نام برند، تیتر و شهر را همان لحظه در پیش‌نمایش می‌بینی." },
  { q: "زمان و هزینهٔ کار چطور مشخص می‌شود؟", a: "پس از روشن‌شدن صفحات، امکانات و محتوای موردنیاز، محدودهٔ کار و برآورد زمان و هزینه به‌صورت شفاف مشخص می‌شود." },
  { q: "با چه فناوری‌هایی کار می‌کنی؟", a: "برای رابط کاربری React، Next.js و TypeScript؛ برای بک‌اند Node.js، ASP.NET Core و Python؛ و برای هوش مصنوعی اتصال به مدل‌های زبانی و ساخت API. انتخاب نهایی بر اساس نیاز پروژه است." },
  { q: "آیا پروژه‌های خارج از شهر یا خارج از ایران را هم قبول می‌کنی؟", a: "بله. همکاری به‌صورت دورکاری انجام می‌شود و جلسه‌ها، پیش‌نمایش‌ها و تحویل کار آنلاین است." },
] as const;

/**
 * Content-Security-Policy for a static export (GitHub Pages cannot send headers,
 * so it is delivered with <meta http-equiv>). Next.js static pages need inline
 * bootstrap scripts, hence 'unsafe-inline' here; scripts/hash-csp.mjs swaps it for the hashes of each
 * page's own scripts after the build. Everything else is locked to this origin.
 */
/** Supabase origin for the customer/admin panels, when configured (see supabase/schema.sql). */
const panelBackendOrigin = (() => {
  try { return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : ""; } catch { return ""; }
})();

/** Cloudflare Turnstile (optional CAPTCHA on the panel's auth forms). */
const turnstileOrigin = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? "https://challenges.cloudflare.com" : "";

export function contentSecurityPolicy(isDev = false) {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${turnstileOrigin ? ` ${turnstileOrigin}` : ""}${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${panelBackendOrigin ? ` ${panelBackendOrigin}` : ""}${turnstileOrigin ? ` ${turnstileOrigin}` : ""}${isDev ? " ws: wss:" : ""}`,
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://wa.me mailto:",
    // 'self' lets the home showcase frame the static demos in /showcase.
    `frame-src 'self'${turnstileOrigin ? ` ${turnstileOrigin}` : ""}`,
    "manifest-src 'self'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}
