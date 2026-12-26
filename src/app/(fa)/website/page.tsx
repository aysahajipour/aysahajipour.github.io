import type { Metadata } from "next";
import Link from "next/link";
import { businessPages } from "@/lib/businessPages";
import { breadcrumb, graph, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import "../free/free.css";
import "./website.css";

const title = "طراحی سایت برای کسب‌وکارهای مختلف";
const description = "راهنمای طراحی سایت رستوران، کلینیک، فروشگاه اینترنتی، املاک و آموزشگاه: امکانات لازم، بسته‌ی مناسب، زمان و هزینه‌ی شروع هر کدام.";
const path = "/website/";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: "website", locale: "fa_IR", url: path, title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

export default function WebsiteIndex() {
  const jsonLd = graph(
    { "@type": "CollectionPage", "@id": `${site.url}${path}#page`, url: `${site.url}${path}`, name: title, description, inLanguage: "fa-IR", author: personRef,
      mainEntity: { "@type": "ItemList", itemListElement: businessPages.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.title, url: `${site.url}${path}${b.slug}/` })) } },
    breadcrumb([title, path]),
  );
  return (
    <main className="free" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <nav className="free-nav" aria-label="ناوبری">
        <Link prefetch={false} href="/">limestack.dev</Link>
        <Link prefetch={false} href="/price/">محاسبه‌ی هزینه</Link>
      </nav>
      <header className="free-head">
        <h1>کسب‌وکار تو چه <em>سایتی</em> لازم دارد؟</h1>
        <p>سایت رستوران با سایت مطب فرق دارد. کارت را انتخاب کن تا ببینی چه امکاناتی واقعاً لازم داری، از کدام بسته شروع کنی و چه چیزهایی آماده کنی.</p>
      </header>
      <ul className="site-cards">{businessPages.map(b => (
        <li key={b.slug}><Link prefetch={false} href={`${path}${b.slug}/`}>
          <img src={`/demos/cartoon/${b.slug}-hero-800.webp`} alt="" width={800} height={450} loading="lazy" decoding="async"/>
          <h2>{b.h1.join(" ")}</h2><p>{b.description}</p>
        </Link></li>
      ))}</ul>
      <section className="free-cta">
        <h2>کارت در این فهرست نیست؟</h2>
        <p>چند خط درباره‌اش بنویس. نیازت را رایگان بررسی می‌کنم و ظرف ۲۴ ساعت قیمت قطعی می‌گیری.</p>
        <div className="free-cta-row"><a className="free-btn" href="/#project-brief">نوشتن درباره‌ی پروژه</a><Link prefetch={false} className="free-btn free-btn-ghost" href="/price/">محاسبه‌ی هزینه</Link></div>
      </section>
    </main>
  );
}
