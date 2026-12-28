import type { Metadata } from "next";
import "./vazirmatn.css";
import "./manrope.css";
import "./globals.css";
import "./home-v2.css";
import "./brand-theme.css";
import "./i18n-layout.css";
import "./neon-day.css";
import "./one-look.css";
import "./type-scale.css";
import { themeScript } from "./theme";
import { contentSecurityPolicy, site } from "@/lib/site";
import { getDictionary, localeMeta, localePath, locales } from "@/i18n";

export const metadata: Metadata = { metadataBase: new URL(site.url), title: "404 · صفحه پیدا نشد / Page not found" }; // Next adds <meta name="robots" content="noindex"> to the 404 itself (links are still followed by default).

// One static 404 serves every language, so it shows the message in all four.
export default function GlobalNotFound() {
  return <html lang="fa" dir="rtl" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: themeScript }} />
    <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy(process.env.NODE_ENV === "development")} />
  </head><body>
    <main className="studio-home not-found-page">
      <p dir="ltr" className="not-found-code">ERROR / 404</p>
      <div className="not-found-grid">
        {locales.map(lang => { const t = getDictionary(lang).notFound; const Heading = lang === "fa" ? "h1" : "h2"; return <section key={lang} lang={lang} dir={localeMeta[lang].dir}>
          {/* The page has one h1 (the Persian default); the translations are its sub-headings. */}
          <Heading className="not-found-title">{t.headingA} <em>{t.headingB}</em></Heading>
          <p>{t.body}</p>
          <div className="not-found-actions">
            <a href={localePath(lang, "/")} className="v2-primary">{t.home}</a>
            {/* The demo studio is Persian-only, so other languages get a small "in Persian" note. */}
            <a href="/demo/" hrefLang="fa" className="v2-ghost not-found-demo">{t.demo}{lang !== "fa" && <small> ({getDictionary(lang).common.persianOnly})</small>}</a>
          </div>
        </section>; })}
      </div>
    </main>
  </body></html>;
}
