import Link from "next/link";
import { guides } from "@/lib/guides";
import { address, breadcrumb, graph, pageMetadata, personRef } from "@/lib/seo";
import FreeNav from "../free/FreeNav";
import "../free/free.css";
import "../website/website.css";
import "./guide.css";
import { BCP47, DIR, LANG, to } from "@/i18n/edition";

const title = "راهنمای سفارش و ساخت سایت";
const description = "جواب ساده به سؤال‌های قبل از سفارش سایت: سایت یا اینستاگرام، وردپرس یا کدنویسی اختصاصی، قرارداد طراحی سایت و پیدا شدن در گوگل.";
const path = "/guide/";

export const metadata = pageMetadata({ path, title, description });

export default function GuideIndex() {
  const jsonLd = graph(
    { "@type": "CollectionPage", "@id": `${address(path)}#page`, url: address(path), name: title, description, inLanguage: BCP47, author: personRef,
      mainEntity: { "@type": "ItemList", itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: address(`${path}${g.slug}/`) })) } },
    breadcrumb([title, path]),
  );
  return (
    <main className="free" dir={DIR} lang={LANG}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href={to("/website/")}>همه‌ی کسب‌وکارها</Link>
      </FreeNav>
      <header className="free-head">
        <h1>{title}</h1>
        <p>هر راهنما با جواب کوتاه شروع می‌شود و بعد دلیلش را می‌گوید.</p>
      </header>
      <ul className="guide-cards">{guides.map(g => (
        <li key={g.slug}><Link prefetch={false} href={to(`${path}${g.slug}/`)}><h2>{g.title}</h2><p>{g.description}</p></Link></li>
      ))}</ul>
    </main>
  );
}
