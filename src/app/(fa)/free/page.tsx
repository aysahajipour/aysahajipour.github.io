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

export default function FreePage() {
  return (
    <main className="free" dir="rtl" lang="fa">
      <nav className="free-nav" aria-label="ناوبری">
        <Link prefetch={false} href="/">limestack.dev</Link>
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
          <a className="free-btn free-btn-ghost" href="/#project-brief">شروع پروژه</a>
          <a className="free-btn free-btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer">واتساپ</a>
        </div>
      </section>
    </main>
  );
}
