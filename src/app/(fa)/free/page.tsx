import Link from "next/link";
import Pic from "../../Pic";
import { site } from "@/lib/site";
import { cheatSheets } from "@/lib/cheatsheets";
import SheetLinks from "./SheetLinks";
import FreeNav from "./FreeNav";
import "./free.css";
import { address, pageMetadata } from "@/lib/seo";
import { BCP47, DIR, LANG, LTR, to } from "@/i18n/edition";

/** Where the pictures of the sheets in this language are. */
const shelf = LANG === "fa" ? "/free" : `/free/${LANG}`;
const sheet = (id: string) => `${shelf}/${id}.jpg`;

const title = "چیت‌شیت‌های رایگان برنامه‌نویسی";
const description = "چیت‌شیت‌های رایگان فارسی برای ترمینال، Git، پایتون، Regex، Docker، HTTP، SQL، API و سؤال‌های مصاحبه‌ی فرانت‌اند؛ با متن کامل و دانلود.";

export const metadata = pageMetadata({ path: "/free/", title, description, image: sheet("git"), size: [1080, 1350] });

const pageUrl = address("/free/");
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage", "@id": `${pageUrl}#page`, url: pageUrl, name: title, description, inLanguage: BCP47,
      isPartOf: { "@type": "WebSite", name: site.shortName, url: address("/") },
      author: { "@id": `${site.url}/#person` },
      mainEntity: {
        "@type": "ItemList", numberOfItems: cheatSheets.length,
        itemListElement: cheatSheets.map((c, i) => ({
          "@type": "ListItem", position: i + 1, url: `${pageUrl}#${c.id}`,
          item: { "@type": "CreativeWork", name: c.title, description: c.summary, inLanguage: BCP47, isAccessibleForFree: true, image: `${site.url}${sheet(c.id)}`, keywords: c.tags },
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.shortName, item: address("/") },
        { "@type": "ListItem", position: 2, name: title, item: pageUrl },
      ],
    },
  ],
};

const dirOf = (text: string) => (/[\u0600-\u06FF]/.test(text) ? "rtl" : "ltr");

/** Isolates each Latin run, so lists like "CSS، JavaScript، Git" keep their right-to-left order. */
function Mixed({ text }: { text: string }) {
  if (LTR) return text;
  return text.split(/([A-Za-z](?:[\w.+#/:()-]| (?=[A-Za-z\d+]))*)/).map((part, i) => (i % 2 ? <bdi key={i}>{part}</bdi> : part));
}

export default function FreePage() {
  return (
    <main className="free" dir={DIR} lang={LANG}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <FreeNav>
        <Link prefetch={false} href={to("/challenges/")}>چالش‌ها</Link>
        <Link prefetch={false} href={to("/code/")}>کدها</Link>
        {site.instagram && <a className="free-nav-extra" href={site.instagram} target="_blank" rel="noopener noreferrer">اینستاگرام</a>}
      </FreeNav>
      <header className="free-head">
        <span className="free-kicker">رایگان · فارسی · قابل دانلود</span>
        <h1>چیت‌شیت‌های <em>برنامه‌نویسی</em></h1>
        <p>همان چیت‌شیت‌های ریلزهای اینستاگرام. روی هرکدام بزن تا باز شود، بعد بخوان یا دانلودش کن.</p>
        <ul className="free-index">{cheatSheets.map(c => <li key={c.id}><a href={`#${c.id}`}>{c.keyword}</a></li>)}</ul>
      </header>
      <section className="free-grid" id="all" aria-label="چیت‌شیت‌ها">
        {cheatSheets.map(c => {
          const List = c.ordered ? "ol" : "ul";
          return (
            <article key={c.id} id={c.id} className="free-card">
              {/* Phones: a small tile first; tapping it opens this same card at full width (:target in free.css). */}
              <a href={`#${c.id}`} className="free-tile">
                <Pic src={`${shelf}/thumb/${c.id}.webp`} alt="" width={540} height={675} loading="lazy" decoding="async"/>
                <b><Mixed text={c.title}/></b>
              </a>
              <div className="free-top">
                <div className="free-row">
                  <span className="free-tag" dir="ltr">{c.keyword}</span>
                  <a className="free-all" href="#all"><span className="free-all-wide">همه‌ی چیت‌شیت‌ها ↑</span><span className="free-all-phone">بستن ✕</span></a>
                </div>
                <h2><Mixed text={c.title}/></h2>
                <p><Mixed text={c.summary}/></p>
              </div>
              <a href={sheet(c.id)} target="_blank" rel="noopener" className="free-img">
                <Pic src={`${shelf}/view/${c.id}.webp`} alt={c.title} width={1000} height={1250} loading="lazy" decoding="async"/>
              </a>
              <div className="free-body">
                <div className="free-actions">
                  <a className="free-btn" href={sheet(c.id)} download={`limestack-${c.id}.jpg`}>دانلود عکس</a>
                  <span className="free-meta">{c.tags}</span>
                </div>
                <details className="free-text" suppressHydrationWarning>
                  <summary>{c.ordered ? "مرحله‌ها به‌صورت متن" : "متن چیت‌شیت"}</summary>
                  <List>
                    {c.items.map(([term, text, example]) => (
                      <li key={term + example}>
                        <b dir={dirOf(term)}>{term}</b>
                        <code dir={dirOf(example)}>{example}</code>
                        <span><Mixed text={text}/></span>
                      </li>
                    ))}
                  </List>
                </details>
              </div>
            </article>
          );
        })}
      </section>
      <SheetLinks/>
      <section className="free-cta">
        <h2>برای کسب‌وکارت سایت می‌خواهی؟</h2>
        <p>طراحی سایت اختصاصی، فروشگاه آنلاین، نوبت‌دهی و چت‌بات هوش مصنوعی. قبل از سفارش، دموی سایتت را همین حالا ببین.</p>
        <div className="free-cta-row">
          <Link prefetch={false} className="free-btn" href={to("/demo/")}>ساخت دموی رایگان</Link>
          <Link prefetch={false} className="free-btn free-btn-ghost" href={to("/price/")}>هزینه‌ی سایتت را حساب کن</Link>
          <a className="free-btn free-btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer">واتساپ</a>
        </div>
      </section>
    </main>
  );
}
