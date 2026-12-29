import type { Metadata, Viewport } from "next";
import "./estedad.css";
import "./manrope.css";
import "./jetbrains.css";
import "./globals.css";
import "./light-theme.css";
import "./light-tweaks.css";
import "./neon-day.css";
import "./responsive.css";
import "./one-look.css";
import "./type-scale.css";
import { contentSecurityPolicy, site } from "@/lib/site";
import { getDictionary, languageAlternates, localeMeta, localePath, locales, type Locale } from "@/i18n";
import { preload } from "react-dom";
import DetailsAutoClose from "./DetailsAutoClose";
import LocalePreference from "./LocalePreference";
import VisitTracker from "./VisitTracker";
import { LazyDeskMotion, LazyPixelCursor } from "./LazyClient";
import PhoneNav from "./PhoneNav";
import ShowOn from "./ShowOn";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import HistoryFix from "./HistoryFix";
import KeepFiles from "./KeepFiles";
import { THEME_BAR, themeScript } from "./theme";
import { sharePicture } from "@/lib/share";

/** Site-wide metadata for one language; pages add their own title and canonical URL. */
export function rootMetadata(lang: Locale): Metadata {
  const t = getDictionary(lang);
  // What the page offers first, the brand after it, the same order as the title template below.
  const title = `${t.meta.titleSuffix} | ${t.meta.name}`;
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${t.meta.name}` },
    description: t.meta.description,
    keywords: [...t.meta.keywords, site.nameEn, site.name],
    applicationName: t.meta.name,
    authors: [{ name: t.meta.name, url: site.url }],
    creator: t.meta.name,
    publisher: t.meta.name,
    category: "technology",
    alternates: { canonical: localePath(lang, "/"), languages: languageAlternates("/") },
    formatDetection: { telephone: false, email: false, address: false },
    openGraph: {
      type: "website",
      locale: localeMeta[lang].og,
      alternateLocale: locales.filter(l => l !== lang).map(l => localeMeta[l].og),
      url: localePath(lang, "/"),
      siteName: t.meta.name,
      title,
      description: t.meta.description,
      images: [{ url: sharePicture(lang), width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description: t.meta.description, images: [sharePicture(lang)] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    verification: {
      ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } : {}),
    },
    referrer: "strict-origin-when-cross-origin",
  };
}

export const rootViewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: THEME_BAR.light }, { media: "(prefers-color-scheme: dark)", color: THEME_BAR.dark }], colorScheme: "light dark" };

export default function RootShell({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  // Persian and Arabic pages need the Estedad Arabic-script file for their first paint; React emits one <link rel=preload>.
  if (localeMeta[lang].dir === "rtl") preload("/fonts/estedad-arabic-2.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  // English and French text is set in Manrope; preloading its Latin file avoids a late swap that reflows the text.
  else preload("/fonts/manrope-latin-2.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={lang} dir={localeMeta[lang].dir} suppressHydrationWarning>
      <head>
        {/* Day or night, applied before first paint so the page does not flash in the wrong one. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy(process.env.NODE_ENV === "development")} />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-friendly summary" />
      </head>
      <body>{lang === "fa" && <LocalePreference/>}<ShowOn part="header"><SiteHeader lang={lang}/></ShowOn>{children}<ShowOn part="footer"><SiteFooter lang={lang}/></ShowOn><PhoneNav lang={lang}/><HistoryFix/><KeepFiles/><LazyPixelCursor/><LazyDeskMotion/><DetailsAutoClose/><VisitTracker lang={lang}/></body>
    </html>
  );
}
