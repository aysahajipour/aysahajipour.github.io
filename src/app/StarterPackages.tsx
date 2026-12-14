import { ArrowDownLeft, Check } from "lucide-react";
import type { Locale } from "@/i18n";
import { formatUsd, packagesFor } from "@/lib/packages";
import "./starter-packages.css";

/** USD starter packages for the international pages (EN, FR, AR). */
export default function StarterPackages({ lang }: { lang: Locale }) {
  const p = packagesFor(lang);
  if (!p) return null;
  return <section className="v2-packages" id="pricing" aria-labelledby="pricing-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">PRICING / STARTER PACKAGES</span><span>{p.label}</span></div>
    <div className="v2-packages-heading"><h2 id="pricing-title">{p.titleA} <em>{p.titleB}</em></h2><p>{p.body}</p></div>
    <div className="v2-packages-grid">{p.items.map((item, i) => <article key={item.id} className="v2-package">
      <span className="v2-package-n" aria-hidden="true">0{i + 1}</span>
      <h3>{item.name}</h3>
      <p className="v2-package-price"><small>{p.from}</small> <strong dir="ltr">{formatUsd(item.fromUsd)}</strong></p>
      <p className="v2-package-time">{item.time}</p>
      <p className="v2-package-summary">{item.summary}</p>
      <ul>{item.includes.map(x => <li key={x}><Check size={15} aria-hidden="true"/>{x}</li>)}</ul>
      <a href="#project-brief" className="v2-package-cta">{p.cta} <ArrowDownLeft size={16} aria-hidden="true"/></a>
    </article>)}</div>
    <p className="v2-packages-note">{p.note}</p>
  </div></section>;
}
