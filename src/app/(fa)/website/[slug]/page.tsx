import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { businessPage, businessPages } from "@/lib/businessPages";
import { breadcrumb, faqSchema, graph, packageOffer, personRef, guideByline, guidePage } from "@/lib/seo";
import { demoBySlug, lookShot } from "@/lib/demos";
import { site } from "@/lib/site";
import Pic from "../../../Pic";
import OrderLink from "../OrderLink";
import PackageTable from "../PackageTable";
import FreeNav from "../../free/FreeNav";
import "../../free/free.css";
import "../website.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => businessPages.map(b => ({ slug: b.slug }));

/** Names the three ready designs in the description, where they fit. */
const withDesigns = (b: { slug: string; description: string }) => {
  const looks = demoBySlug(b.slug)?.looks.map(l => l.name).join("، ");
  return looks ? `${b.description.replace(/ همراه با دموی قابل ویرایش\.$/, "")} سه طراحی آماده: ${looks}.` : b.description;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = businessPage((await params).slug);
  if (!b) return {};
  const { title } = b;
  // Search results cut a description at about 160 characters: the designs are named only where they fit.
  const long = withDesigns(b), description = long.length <= 160 ? long : b.description;
  const url = `/website/${b.slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "fa_IR", url, title, description, images: [{ url: `/demos/og/${b.slug}.jpg`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [`/demos/og/${b.slug}.jpg`] },
    robots: { index: true, follow: true },
  };
}

export default async function BusinessWebsitePage({ params }: Props) {
  const b = businessPage((await params).slug);
  if (!b) notFound();
  const path = `/website/${b.slug}/`;
  const name = b.h1.join(" ");
  const looks = demoBySlug(b.slug)?.looks ?? [];
  const jsonLd = graph(
    guidePage(path, name, b.description, `/demos/og/${b.slug}.jpg`),
    { "@type": "ItemList", "@id": `${site.url}${path}#designs`, name: `سه طراحی آماده برای سایت ${b.name}`, numberOfItems: looks.length,
      itemListElement: looks.map((l, i) => ({ "@type": "ListItem", position: i + 1, name: l.name, description: l.feel, image: `${site.url}${lookShot(b.slug, i + 1)}`, url: `${site.url}/demo/?business=${b.slug}&look=${i + 1}` })) },
    { "@type": "Service", "@id": `${site.url}${path}#service`, name, serviceType: name, description: withDesigns(b), url: `${site.url}${path}`, provider: personRef,
      areaServed: { "@type": "Country", name: "Iran" }, availableLanguage: "fa", offers: b.fits.map(([id]) => packageOffer(id, path)) },
    breadcrumb(["طراحی سایت", "/website/"], [b.name, path]),
    faqSchema(path, b.faq),
  );
  return (
    <main className="free" dir="rtl" lang="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href="/website/">همه‌ی کسب‌وکارها</Link>
      </FreeNav>
      <header className="free-head"><h1 className="site-title">{b.h1[0]} <em>{b.h1[1]}</em></h1></header>
      <div className="site-body">
        <section>
          <p className="site-answer">{b.answer}</p>
          <p className="site-caption">{guideByline}</p>
          <div className="free-cta-row">
            <OrderLink className="free-btn" pkg="" notes={`کسب‌وکار: ${b.name}`} goal={`یک سایت برای ${b.name} می‌خواهم.`}>گرفتن قیمت قطعی</OrderLink>
            <a className="free-btn free-btn-ghost" href={`/demo/?business=${b.slug}`}>دیدن سه طراحی آماده</a>
          </div>
        </section>
        <section className="site-looks">
          <h2>سه طراحی آماده برای {b.name}</h2>
          <ul>{looks.map((l, i) => <li key={l.name}><a href={`/demo/?business=${b.slug}&look=${i + 1}`}>
            <Pic src={lookShot(b.slug, i + 1)} alt={`طراحی ${l.name} برای سایت ${b.name}`} width={800} height={480} loading={i ? "lazy" : undefined} decoding="async"/>
            <h3>{l.name}</h3><p>{l.feel}</p>
          </a></li>)}</ul>
          <p className="site-caption">هر سه را با اسم کسب‌وکار خودت زنده ببین؛ با یک ثبت‌نام رایگان باز می‌شود.</p>
        </section>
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
          <Link prefetch={false} className="free-btn free-btn-ghost" href="/price/">محاسبه‌ی هزینه</Link>
        </div>
      </section>
    </main>
  );
}
