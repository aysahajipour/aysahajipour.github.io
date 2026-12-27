import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { businessPage, businessPages } from "@/lib/businessPages";
import { packages } from "@/lib/packages";
import { breadcrumb, faqSchema, graph, packageOffer, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import OrderLink from "../OrderLink";
import PackageTable from "../PackageTable";
import "../../free/free.css";
import "../website.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => businessPages.map(b => ({ slug: b.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = businessPage((await params).slug);
  if (!b) return {};
  const { title, description } = b;
  const url = `/website/${b.slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "fa_IR", url, title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
    robots: { index: true, follow: true },
  };
}

export default async function BusinessWebsitePage({ params }: Props) {
  const b = businessPage((await params).slug);
  if (!b) notFound();
  const path = `/website/${b.slug}/`;
  const name = b.h1.join(" ");
  const online = packages.fa.items.find(p => p.id === "platform")!.name;
  const jsonLd = graph(
    { "@type": "Service", "@id": `${site.url}${path}#service`, name, serviceType: name, description: b.description, url: `${site.url}${path}`, provider: personRef,
      areaServed: { "@type": "Country", name: "Iran" }, availableLanguage: "fa", offers: b.fits.map(([id]) => packageOffer(id, path)) },
    breadcrumb(["طراحی سایت", "/website/"], [b.name, path]),
    faqSchema(path, b.faq),
  );
  return (
    <main className="free" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <nav className="free-nav" aria-label="ناوبری">
        <Link prefetch={false} href="/">limestack.dev</Link>
        <Link prefetch={false} href="/website/">همه‌ی کسب‌وکارها</Link>
      </nav>
      <header className="free-head"><h1 className="site-title">{b.h1[0]} <em>{b.h1[1]}</em></h1></header>
      <div className="site-body">
        <section>
          <p className="site-answer">{b.answer}</p>
          <div className="free-cta-row">
            <OrderLink className="free-btn" pkg="" notes={`کسب‌وکار: ${b.name}`} goal={`یک سایت برای ${b.name} می‌خواهم.`}>گرفتن قیمت قطعی</OrderLink>
            <a className="free-btn free-btn-ghost" href={`/demo/?business=${b.slug}`}>ساخت دموی همین سایت</a>
          </div>
        </section>
        <figure style={{ margin: 0 }}>
          <img className="site-hero" src={`/demos/cartoon/${b.slug}-hero-1100.webp`} alt={`تصویر دموی سایت ${b.name}`} width={1100} height={619} decoding="async"/>
          <figcaption className="site-caption">تصویر از دموی نمایشی است، نه سایت یک مشتری واقعی.</figcaption>
        </figure>
        <section><h2>{b.needsTitle}</h2><div className="site-needs">{b.needs.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div></section>
        <section>
          <h2>هزینه و زمان {name}</h2>
          <PackageTable rows={b.fits}/>
          <p className="site-caption">این‌ها قیمت شروع‌اند. قیمت قطعی و زمان تحویل پیش از شروع کار کتبی اعلام می‌شود. <Link prefetch={false} href="/price/">با ۴ سؤال دقیق‌تر حساب کن</Link></p>
        </section>
        <section><h2>{b.mistakesTitle}</h2><div className="site-list">{b.mistakes.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div></section>
        {b.proof && <section><h2>تجربه‌ی واقعی در این زمینه</h2><p>{b.proof.text}</p><Link prefetch={false} className="site-link" href={b.proof.href}>{b.proof.label}</Link></section>}
        <section><h2>قبل از شروع این‌ها را آماده کن</h2><ul className="site-prepare">{b.prepare.map(p => <li key={p}>{p}</li>)}</ul></section>
        <section className="site-faq"><h2>سؤال‌های رایج</h2>{b.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
        <nav aria-labelledby="more-sites"><h2 id="more-sites">راهنمای کسب‌وکارهای دیگر</h2><ul className="site-more">{businessPages.filter(o => o.slug !== b.slug).map(o => <li key={o.slug}><Link prefetch={false} href={`/website/${o.slug}/`}>{o.name}</Link></li>)}</ul></nav>
      </div>
      <section className="free-cta">
        <h2>بگو سایتت باید چه کاری بکند</h2>
        <p>فرم کوتاه است و ثبت‌نام نمی‌خواهد. ظرف ۲۴ ساعت قیمت قطعی و زمان تحویل را می‌گیری.</p>
        <div className="free-cta-row">
          <OrderLink className="free-btn" pkg="" notes={`کسب‌وکار: ${b.name}`} goal={`یک سایت برای ${b.name} می‌خواهم.`}>ثبت درخواست</OrderLink>
          <OrderLink className="free-btn free-btn-ghost" pkg={online} notes={`کسب‌وکار: ${b.name}`} goal={`یک سایت برای ${b.name} می‌خواهم.`}>درخواست سایت با سیستم آنلاین</OrderLink>
        </div>
      </section>
    </main>
  );
}
