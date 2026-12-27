import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumb, graph, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import { reelCodes, type ReelCode } from "@/lib/reelCodes";
import CopyButton from "./CopyButton";
import FreeNav from "../free/FreeNav";
import "../free/free.css";
import "./code.css";

const title = "کد کامل ریل‌های برنامه‌نویسی";
const description = "کد کامل ریل‌های اینستاگرام limestack: BFS و Dijkstra با پایتون و سایت کافه با HTML و CSS؛ با توضیح ساده، خروجی و دکمه‌ی کپی.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/code/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/code/", title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

const jsonLd = graph({
  "@type": "CollectionPage",
  name: title,
  description,
  inLanguage: "fa-IR",
  url: `${site.url}/code/`,
  author: personRef,
  hasPart: reelCodes.map(r => ({
    "@type": "SoftwareSourceCode", name: r.title, description: r.summary, url: `${site.url}/code/#${r.id}`,
    programmingLanguage: r.preview ? "HTML" : "Python", isAccessibleForFree: true,
  })),
}, breadcrumb([title, "/code/"]));

/** The HTML file with its stylesheet inlined, so the preview is exactly the code on the page. */
const previewHtml = ({ files: [html, css] }: ReelCode) =>
  html.code.replace('<link rel="stylesheet" href="style.css">', `<style>${css.code}</style>`);

/** Isolates each Persian run, so brackets, quotes and numbers around it keep their place in left-to-right code. */
const Code = ({ children }: { children: string }) =>
  children.split(/([\u0600-\u06FF][\u0600-\u06FF\u200C ،؛]*[\u0600-\u06FF]|[\u0600-\u06FF])/).map((part, i) => (i % 2 ? <bdi key={i}>{part}</bdi> : part));

export default function CodePage() {
  return (
    <main className="free code" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href="/free/">چیت‌شیت‌ها</Link>
        {site.instagram && <a className="free-nav-extra" href={site.instagram} target="_blank" rel="noopener noreferrer">اینستاگرام</a>}
      </FreeNav>
      <header className="free-head">
        <span className="free-kicker">رایگان · آماده‌ی کپی</span>
        <h1>کد کامل <em>ریل‌ها</em></h1>
        <p>کدی که در ریل دیدی این‌جاست. کپی کن، اجرا کن و عددهایش را عوض کن تا ببینی چه می‌شود.</p>
        <ul className="free-index">{reelCodes.map(r => <li key={r.id}><a href={`#${r.id}`}>{r.keyword}</a></li>)}</ul>
      </header>
      {reelCodes.map(r => (
        <article key={r.id} id={r.id} className="free-card code-card">
          <span className="free-tag">{r.keyword}</span>
          <h2>{r.title}</h2>
          <p>{r.summary}</p>
          {r.files.map(f => (
            <div key={f.name} className="code-file" dir="ltr">
              <div className="code-bar"><b>{f.name}</b><CopyButton code={f.code} name={f.name} /></div>
              <pre tabIndex={0} aria-label={f.name}><code><Code>{f.code}</Code></code></pre>
            </div>
          ))}
          {r.output && (
            <div className="code-out">
              <b>خروجی</b>
              <pre dir="ltr"><Code>{r.output}</Code></pre>
            </div>
          )}
          {r.preview && (
            <div className="code-out">
              <b>نتیجه</b>
              <iframe title={`پیش‌نمایش ${r.title}`} srcDoc={previewHtml(r)} sandbox="" loading="lazy" />
            </div>
          )}
          <h3>چطور کار می‌کند؟</h3>
          <ol>{r.steps.map(s => <li key={s}>{s}</li>)}</ol>
        </article>
      ))}
      <section className="free-cta">
        <h2>برای کسب‌وکارت سایت می‌خواهی؟</h2>
        <p>طراحی سایت اختصاصی، فروشگاه آنلاین، نوبت‌دهی و چت‌بات هوش مصنوعی. قبل از سفارش، دموی سایتت را همین حالا ببین.</p>
        <div className="free-cta-row">
          <Link prefetch={false} className="free-btn" href="/demo/">ساخت دموی رایگان</Link>
          <Link prefetch={false} className="free-btn free-btn-ghost" href="/price/">هزینه‌ی سایتت را حساب کن</Link>
        </div>
      </section>
    </main>
  );
}
