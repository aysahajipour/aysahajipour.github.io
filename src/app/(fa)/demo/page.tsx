import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import DemoBuilder from "./DemoBuilder";
import DemoGate from "./DemoGate";
import { breadcrumb, graph, personRef } from "@/lib/seo";
import { site } from "@/lib/site";
import { businesses, businessOrder } from "./demoContent";

const title = "ساخت دموی سایت";
const description = "دموی سایت رستوران، کلینیک، فروشگاه، املاک، هتل یا آموزشگاهت را بساز؛ رنگ، عکس، لوگو و متن را عوض کن و نتیجه را همان لحظه ببین.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/demo/" },
  openGraph: { type: "website", locale: "fa_IR", url: "/demo/", title, description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
};

const jsonLd = graph(
  { "@type": "WebApplication", "@id": `${site.url}/demo/#app`, name: title, description, url: `${site.url}/demo/`, inLanguage: "fa-IR", applicationCategory: "DesignApplication", operatingSystem: "Web", isAccessibleForFree: true, author: personRef },
  breadcrumb([title, "/demo/"]),
);

/**
 * The builder reads its settings from the URL, so it renders only in the browser.
 * The fallback is the static HTML: a real heading, intro and the list of templates, so the page has content without JavaScript.
 */
function DemoIntro() {
  return <main className="studio builder-page" aria-busy="true">
    <header className="studio-header"><div className="studio-header-inner">
      <Link prefetch={false} href="/" className="studio-back">بازگشت به سایت</Link>
      <a href="/#project-brief" className="studio-header-cta">سفارش طرح</a>
    </div></header>
    <section className="studio-intro">
      <span className="studio-kicker">قبل از سفارش، سایتت را ببین</span>
      <h1>سایت کسب‌وکارت را <em>زنده طراحی کن.</em></h1>
      <p>قالب را انتخاب کن، اسم، لوگو، رنگ، عکس و متن‌ها را عوض کن و نتیجه را همان لحظه روی یک سایت کامل ببین. وقتی پسندیدی، همین تنظیمات را برای ساخت نسخهٔ واقعی بفرست.</p>
      <h2 className="demo-seo-title">قالب‌های آماده</h2>
      <ul className="demo-seo-list">{businessOrder.map(id => { const b = businesses[id]; return <li key={id}><a href={`/demo/?business=${id}`}><strong>{b.label}</strong> — {b.headline}</a></li>; })}</ul>
    </section>
  </main>;
}

export default function DemoPage() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /><Suspense fallback={<DemoIntro />}><DemoGate><DemoBuilder /></DemoGate></Suspense></>;
}
