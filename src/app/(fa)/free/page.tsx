import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { cheatSheets } from "@/lib/cheatsheets";
import "./free.css";

const title = "چیت‌شیت‌های رایگان برنامه‌نویسی";
const description = "۱۸ چیت‌شیت رایگان فارسی: ترمینال، Git، پایتون، Regex، Docker، Flexbox، HTTP، SQL و JOIN، API، شبکه، ساختار داده، OOP، سؤال‌های مصاحبه و نقشهٔ راه فرانت‌اند. ببین، ذخیره کن و دانلود کن.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/free/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/free/", title, description, images: [{ url: "/free/git.jpg", width: 1080, height: 1350 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/free/git.jpg"] },
  robots: { index: true, follow: true },
};

const pageUrl = `${site.url}/free/`;
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage", "@id": `${pageUrl}#page`, url: pageUrl, name: title, description, inLanguage: "fa-IR",
      isPartOf: { "@type": "WebSite", name: site.shortName, url: `${site.url}/` },
      author: { "@id": `${site.url}/#person` },
      mainEntity: {
        "@type": "ItemList", numberOfItems: cheatSheets.length,
        itemListElement: cheatSheets.map((c, i) => ({
          "@type": "ListItem", position: i + 1, url: `${pageUrl}#${c.id}`,
          item: { "@type": "CreativeWork", name: c.title, description: c.summary, inLanguage: "fa-IR", isAccessibleForFree: true, image: `${site.url}/free/${c.id}.jpg`, keywords: c.tags },
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.shortName, item: `${site.url}/` },
        { "@type": "ListItem", position: 2, name: title, item: pageUrl },
      ],
    },
  ],
};

export default function FreePage() {
  return (
    <main className="free" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="free-nav" aria-label="ناوبری">
        <Link prefetch={false} href="/">limestack.dev</Link>
        <Link prefetch={false} href="/challenges/">چالش‌ها با جواب</Link>
        {site.instagram && <a href={site.instagram} target="_blank" rel="noopener noreferrer">اینستاگرام</a>}
      </nav>
      <header className="free-head">
        <span className="free-kicker">رایگان · فارسی · قابل دانلود</span>
        <h1>چیت‌شیت‌های <em>برنامه‌نویسی</em></h1>
        <p>همان چیت‌شیت‌هایی که در ریلزهای اینستاگرام ساختیم، این‌جا یک‌جا. روی هرکدام بزن تا بزرگ شود، یا دانلودش کن و در گالری نگه دار.</p>
        <ul className="free-index">{cheatSheets.map(c => <li key={c.id}><a href={`#${c.id}`}>{c.keyword}</a></li>)}</ul>
      </header>
      <section className="free-grid" aria-label="چیت‌شیت‌ها">
        {cheatSheets.map(c => (
          <article key={c.id} id={c.id} className="free-card">
            <a href={`/free/${c.id}.jpg`} target="_blank" rel="noopener" className="free-img">
              <img src={`/free/${c.id}.jpg`} alt={c.title} width={1080} height={1350} loading="lazy" decoding="async"/>
            </a>
            <div className="free-body">
              <span className="free-tag" dir="ltr">{c.keyword}</span>
              <h2>{c.title}</h2>
              <p>{c.summary}</p>
              {c.items && (
                <details className="free-text">
                  <summary>متن چیت‌شیت</summary>
                  <ul>
                    {c.items.map(([term, text, example]) => (
                      <li key={term + example}><b dir={/[\u0600-\u06FF]/.test(term) ? "rtl" : "ltr"}>{term}</b> {text} <code dir="ltr">{example}</code></li>
                    ))}
                  </ul>
                </details>
              )}
              <div className="free-actions">
                <a className="free-btn" href={`/free/${c.id}.jpg`} download={`limestack-${c.id}.jpg`}>دانلود</a>
                <span className="free-meta">{c.tags}</span>
              </div>
            </div>
          </article>
        ))}
      </section>
      <section className="free-cta">
        <h2>برای کسب‌وکارت سایت می‌خواهی؟</h2>
        <p>طراحی سایت اختصاصی، فروشگاه آنلاین، نوبت‌دهی و چت‌بات هوش مصنوعی. قبل از سفارش، دموی سایتت را همین حالا ببین.</p>
        <div className="free-cta-row">
          <Link prefetch={false} className="free-btn" href="/demo/">ساخت دموی رایگان</Link>
          <Link prefetch={false} className="free-btn free-btn-ghost" href="/price/">هزینه‌ی سایتت را حساب کن</Link>
          <a className="free-btn free-btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer">واتساپ</a>
        </div>
      </section>
    </main>
  );
}
