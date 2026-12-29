import Link from "next/link";
import { ArrowLeft, CalendarCheck, ClipboardCheck, CodeXml, FileText, Instagram, QrCode, SearchX } from "lucide-react";
import { localePath, type Locale } from "@/i18n";
import { businessPages } from "@/lib/businessPages";
import { guides } from "@/lib/guides";
import { DemoFace } from "./DemoCover";
import "./toon-art.css";
import "./home-guides.css";

/** A guide without a picture of its own gets the plain page. */
const icons: Record<string, typeof FileText> = {
  "website-or-instagram": Instagram, "wordpress-or-custom": CodeXml, "before-ordering": ClipboardCheck,
  "not-on-google": SearchX, "qr-menu": QrCode, "online-booking": CalendarCheck,
};

/** Under the sample sites: what a site for each business has and costs, and the questions people ask before ordering. */
export default function HomeGuides({ lang }: { lang: Locale }) {
  return <div className="hg">
    <nav className="hg-box" aria-labelledby="hg-business">
      <h3 id="hg-business">سایت کار تو چه لازم دارد؟</h3>
      <p>امکانات و هزینه‌ی سایت هر کسب‌وکار</p>
      <ul className="hg-faces">{businessPages.map(b => <li key={b.slug}><Link prefetch={false} href={localePath(lang, `/website/${b.slug}/`)}><DemoFace slug={b.slug}/><span>{b.name}</span></Link></li>)}</ul>
    </nav>
    <nav className="hg-box" aria-labelledby="hg-guides">
      <h3 id="hg-guides">قبل از سفارش بخوان</h3>
      <p>جواب کوتاه به سؤال‌های رایج</p>
      <ul className="hg-list">{guides.map(g => { const Icon = icons[g.slug] ?? FileText; return <li key={g.slug}><Link prefetch={false} href={localePath(lang, `/guide/${g.slug}/`)}><i><Icon size={19} aria-hidden="true"/></i><span>{g.name}</span><ArrowLeft className="hg-go" size={17} aria-hidden="true"/></Link></li>; })}</ul>
    </nav>
  </div>;
}
