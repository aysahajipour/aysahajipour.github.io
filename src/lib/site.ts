import { brandName } from "./brand";

export const site = {
  name: "آیسا حاجی‌پور",
  nameEn: "Aisa Hajipour",
  nameAr: "آيسا حاجي بور",
  shortName: brandName,
  description:
    "طراحی سایت اختصاصی و وب‌اپلیکیشن با React و Next.js؛ توسعهٔ API، اتصال هوش مصنوعی، بهینه‌سازی سرعت و سئوی فنی برای کسب‌وکارها.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000",
  email: process.env.CONTACT_EMAIL || "aysahajipour2002@gmail.com",
  phone: "09352505353",
  phoneIntl: "+989352505353",
  github: "https://github.com/aysahajipour",
  karlancer: "https://www.karlancer.com/profile/932869",
  instagram: "https://www.instagram.com/limestack.ir/",
  telegram: process.env.NEXT_PUBLIC_TELEGRAM_URL || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/989352505353",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://www.linkedin.com/in/aisa-hajipour/",
  languages: ["fa", "en", "fr"],
};

/** Public profiles that identify the same person (used by search engines and AI assistants). */
export const sameAs = [site.github, site.karlancer, site.linkedin, site.instagram, site.telegram].filter(Boolean);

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
