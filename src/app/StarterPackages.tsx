import { ArrowDownLeft, Check } from "lucide-react";
import type { Locale } from "@/i18n";
import { defaultCurrency, formatToman, formatUsd, packagesFor, tomanNote } from "@/lib/packages";
import CurrencyToggle from "./CurrencyToggle";
import "./starter-packages.css";

/** Starter packages with a USD / Toman price switch, on every home page. */
export default function StarterPackages({ lang, kicker }: { lang: Locale; kicker: string }) {
  const p = packagesFor(lang);
  if (!p) return null;
  const cur = defaultCurrency(lang);
  return <section className="v2-packages" id="pricing" aria-labelledby="pricing-title" data-cur={cur}><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{p.label}</span></div>
    <div className="v2-packages-heading"><h2 id="pricing-title">{p.titleA} <em>{p.titleB}</em></h2><div><p>{p.body}</p><CurrencyToggle initial={cur} label={p.currency.label} usd={p.currency.usd} irt={p.currency.irt}/></div></div>
    <div className="v2-packages-grid">{p.items.map((item, i) => <article key={item.id} className="v2-package">
      <span className="v2-package-n" aria-hidden="true">0{i + 1}</span>
      <h3>{item.name}</h3>
      <p className="v2-package-price"><small>{p.from}</small> <strong dir="ltr" className="cur-usd">{formatUsd(item.fromUsd)}</strong><strong className="cur-irt">{formatToman(item.fromUsd, lang)}</strong></p>
      <p className="v2-package-time">{item.time}</p>
      <p className="v2-package-summary">{item.summary}</p>
      <ul>{item.includes.map(x => <li key={x}><Check size={15} aria-hidden="true"/>{x}</li>)}</ul>
      <a href="#project-brief" className="v2-package-cta">{p.cta} <ArrowDownLeft size={16} aria-hidden="true"/></a>
    </article>)}
      <article className="v2-package v2-package-custom">
        <span className="v2-package-n" aria-hidden="true">0{p.items.length + 1}</span>
        <h3>{p.custom.name}</h3>
        <p className="v2-package-price"><strong>{p.custom.price}</strong></p>
        <p className="v2-package-time">{p.custom.time}</p>
        <p className="v2-package-summary">{p.custom.summary}</p>
        <ul>{p.custom.includes.map(x => <li key={x}><Check size={15} aria-hidden="true"/>{x}</li>)}</ul>
        <a href="#project-brief" className="v2-package-cta">{p.custom.cta} <ArrowDownLeft size={16} aria-hidden="true"/></a>
      </article>
    </div>
    <p className="v2-packages-note cur-usd">{p.note}</p><p className="v2-packages-note cur-irt">{tomanNote(p, lang)}</p>
  </div></section>;
}
