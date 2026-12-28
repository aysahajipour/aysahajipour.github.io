import DemoCover from "../../DemoCover";
import Link from "next/link";
import { businessPages } from "@/lib/businessPages";
import { address, breadcrumb, graph, pageMetadata, personRef } from "@/lib/seo";
import FreeNav from "../free/FreeNav";
import "../free/free.css";
import "./website.css";
import { BCP47, BETWEEN, DIR, LANG, to } from "@/i18n/edition";

const title = "طراحی سایت برای کسب‌وکارهای مختلف";
const description = "راهنمای طراحی سایت رستوران، کلینیک، فروشگاه اینترنتی، املاک و آموزشگاه: امکانات لازم، بسته‌ی مناسب، زمان و هزینه‌ی شروع هر کدام.";
const path = "/website/";

export const metadata = pageMetadata({ path: path, title, description });

export default function WebsiteIndex() {
  const jsonLd = graph(
    { "@type": "CollectionPage", "@id": `${address(path)}#page`, url: address(path), name: title, description, inLanguage: BCP47, author: personRef,
      mainEntity: { "@type": "ItemList", itemListElement: businessPages.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.title, url: address(`${path}${b.slug}/`) })) } },
    breadcrumb([title, path]),
  );
  return (
    <main className="free" dir={DIR} lang={LANG}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <FreeNav>
        <Link prefetch={false} href={to("/price/")}>محاسبه‌ی هزینه</Link>
      </FreeNav>
      <header className="free-head">
        <h1>کسب‌وکار تو چه <em>سایتی</em> لازم دارد؟</h1>
        <p>سایت رستوران با سایت مطب فرق دارد. کارت را انتخاب کن تا ببینی چه امکاناتی واقعاً لازم داری، از کدام بسته شروع کنی و چه چیزهایی آماده کنی.</p>
      </header>
      <ul className="site-cards">{businessPages.map(b => (
        <li key={b.slug}><Link prefetch={false} href={to(`${path}${b.slug}/`)}>
          <span className="site-cover"><DemoCover slug={b.slug}/></span>
          <h2>{b.h1.join(BETWEEN)}</h2><p>{b.short}</p>
        </Link></li>
      ))}<li className="site-other"><section>
        <h2>کارت در این فهرست نیست؟</h2>
        <p>چند خط درباره‌اش بنویس. نیازت را رایگان بررسی می‌کنم و ظرف ۲۴ ساعت قیمت قطعی می‌گیری.</p>
        <div className="free-cta-row"><a className="free-btn" href={to("/#project-brief")}>نوشتن درباره‌ی پروژه</a><Link prefetch={false} className="free-btn free-btn-ghost" href={to("/price/")}>محاسبه‌ی هزینه</Link></div>
      </section></li></ul>
    </main>
  );
}
