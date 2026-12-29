import Link from "next/link";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { brandName } from "@/lib/brand";
import { site } from "@/lib/site";
import Brand from "./Brand";
import { siteWords } from "./siteWords";
import "./site-chrome.css";

/** One footer for every page: where to go next, how to reach me, and the legal pages. */
export default function SiteFooter({ lang }: { lang: Locale }) {
  const t = getDictionary(lang), w = siteWords[lang];
  const to = (path: string) => localePath(lang, path);
  const year = new Date().toLocaleDateString(lang === "fa" ? "fa-IR" : "en-US", { year: "numeric" });
  const columns: [string, [string, string][]][] = [
    [w.site, [[to("/#work"), t.nav.demos], [to("/demo/"), w.tryDemo], [to("/#projects"), t.nav.projects], [to("/price/"), w.price]]],
    [w.learn, [[to("/website/"), w.business], [to("/guide/"), w.guides], [to("/free/"), w.sheets], [to("/challenges/"), w.challenges]]],
  ];
  const profiles = ([[w.instagram, site.instagram], [w.telegram, site.telegram], [w.linkedin, site.linkedin], [w.github, site.github], [w.karlancer, lang === "fa" ? site.karlancer : ""]] as const).filter(([, href]) => href);
  return <footer className="sf" id="contact"><div className="sf-in">
    <div className="sf-about"><Brand lang={lang} label={t.common.homeAria}/><p>{w.about}</p></div>
    {columns.map(([title, links]) => <nav key={title} className="sf-col" aria-label={title}><p className="sf-title">{title}</p><ul>{links.map(([href, label]) => <li key={href}><Link prefetch={false} href={href}>{label}</Link></li>)}</ul></nav>)}
    <div className="sf-col sf-contact"><p className="sf-title">{w.contact}</p><ul>
      <li><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{w.whatsapp}</a></li>
      <li><a href={`tel:${site.phoneIntl}`}><bdi dir="ltr">{lang === "fa" ? site.phone : site.phoneIntl}</bdi></a></li>
      <li className="sf-mail"><a href={`mailto:${site.email}`}><bdi dir="ltr">{site.email}</bdi></a></li>
    </ul></div>
    <ul className="sf-profiles">{profiles.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>
    <div className="sf-end"><span>© {year} <bdi dir="ltr">{brandName}</bdi></span><Link prefetch={false} href={to("/privacy/")}>{t.footer.privacy}</Link><Link prefetch={false} href={to("/terms/")}>{t.footer.terms}</Link><a href="#top">{t.footer.top}</a></div>
  </div></footer>;
}
