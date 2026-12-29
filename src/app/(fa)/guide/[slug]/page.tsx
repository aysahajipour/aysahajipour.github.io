import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { businessPages } from "@/lib/businessPages";
import { guides } from "@/lib/guides";
import { address, breadcrumb, faqSchema, graph, bylineOf, guidePage, guidesRead, pageMetadata, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import FreeNav from "../../free/FreeNav";
import GuideLinks from "../GuideLinks";
import "../../free/free.css";
import "../../website/website.css";
import "../guide.css";
import { BCP47, DIR, LANG, to } from "@/i18n/edition";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => guides.map(g => ({ slug: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, g = guides.find(o => o.slug === slug);
  return g ? pageMetadata({ path: `/guide/${g.slug}/`, title: g.title, description: g.description }) : {};
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params, g = guides.find(o => o.slug === slug);
  if (!g) notFound();
  const path = `/guide/${g.slug}/`, date = g.date ?? guidesRead;
  const jsonLd = graph(
    guidePage(path, g.title, g.description, undefined, date),
    { "@type": "Article", "@id": `${address(path)}#article`, headline: g.title, description: g.description, inLanguage: BCP47, author: personRef, publisher: personRef,
      datePublished: date, dateModified: date, image: `${site.url}/opengraph-image.png`, mainEntityOfPage: { "@id": `${address(path)}#page` } },
    breadcrumb(["راهنماها", "/guide/"], [g.name, path]),
    faqSchema(path, g.faq),
  );
  return (
    <main className="free" dir={DIR} lang={LANG}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href={to("/guide/")}>همه‌ی راهنماها</Link>
      </FreeNav>
      <header className="free-head"><h1 className="site-title">{g.h1[0]} <em>{g.h1[1]}</em></h1></header>
      <article className="site-body">
        <section>
          <p className="site-answer">{g.answer}</p>
          <p className="site-caption">{bylineOf(date)}</p>
        </section>
        {g.table && <section>
          <h2>مقایسه در یک نگاه</h2>
          <table className="site-table guide-table">
            <thead><tr>{g.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{g.table.rows.map(([topic, ...cells]) => <tr key={topic}><th scope="row">{topic}</th>{cells.map((c, i) => <td key={i} data-of={g.table!.head[i + 1]}>{c}</td>)}</tr>)}</tbody>
          </table>
        </section>}
        {g.sections.map(([title, points]) => <section key={title}><h2>{title}</h2><ul className="guide-points">{points.map(p => <li key={p}>{p}</li>)}</ul></section>)}
        <section className="site-faq"><h2>سؤال‌های رایج</h2>{g.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
        <nav aria-labelledby="your-site"><h2 id="your-site">سایت برای کسب‌وکار تو</h2><ul className="site-more">{businessPages.filter(b => g.business.includes(b.slug)).map(b => <li key={b.slug}><Link prefetch={false} href={to(`/website/${b.slug}/`)}>{b.name}</Link></li>)}<li><Link prefetch={false} href={to("/website/")}>همه‌ی کسب‌وکارها</Link></li></ul></nav>
        <GuideLinks title="راهنماهای دیگر" not={g.slug}/>
      </article>
      <section className="free-cta">
        <h2>هنوز مطمئن نیستی چه سایتی لازم داری؟</h2>
        <p>در چند خط بنویس کارت چیست. رایگان بررسی می‌کنم و اگر سایت لازم نداری، همین را می‌گویم.</p>
        <div className="free-cta-row">
          <a className="free-btn" href={to("/#project-brief")}>ثبت درخواست</a>
          <Link prefetch={false} className="free-btn free-btn-ghost" href={to("/price/")}>محاسبه‌ی هزینه</Link>
        </div>
      </section>
    </main>
  );
}
