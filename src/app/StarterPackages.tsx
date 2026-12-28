import Link from "next/link";
import { ArrowDownLeft, ArrowUpLeft, Check } from "lucide-react";
import { localePath, type Locale } from "@/i18n/config";
import { defaultCurrency, formatToman, formatUsd, packagesFor, usdOf, withRate } from "@/lib/packages";
import CurrencyToggle from "./CurrencyToggle";
import PackageList from "./PackageList";
import "./starter-packages.css";

/** Starter packages with a USD / Toman price switch, on every home page. */
export default function StarterPackages({ lang, kicker }: { lang: Locale; kicker: string }) {
  const p = packagesFor(lang);
  if (!p) return null;
  const cur = defaultCurrency(lang);
  return <section className="v2-packages" id="pricing" aria-labelledby="pricing-title" data-cur={cur}><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{p.label}</span></div>
    <div className="v2-packages-heading"><h2 id="pricing-title">{p.titleA} <em>{p.titleB}</em></h2><div><p>{p.body}</p>{lang === "fa" && <CurrencyToggle initial={cur} label={p.currency.label} usd={p.currency.usd} irt={p.currency.irt}/>}</div></div>
    <div className="v2-packages-grid">{p.items.map((item, i) => <article key={item.id} className={item.featured ? "v2-package v2-package-featured" : "v2-package"}>
      <span className="v2-package-n" aria-hidden="true">0{i + 1}{item.featured && <b className="v2-package-badge">{p.popular}</b>}</span>
      <h3>{item.name}{item.featured && <span className="sr-only"> ({p.popular})</span>}</h3>
      <p className="v2-package-price"><small>{p.from}</small> <strong dir="ltr" className="cur-usd">{formatUsd(usdOf(item.id))}</strong>{lang === "fa" && <strong className="cur-irt">{formatToman(item.id, lang)}</strong>}</p>
      <p className="v2-package-time">{item.time}</p>
      <p className="v2-package-summary">{item.summary}</p>
      <PackageList lang={lang} name={item.name}>
        {item.base && <p className="v2-package-base">{item.base}</p>}
        <ul>{item.includes.map(x => <li key={x}><Check size={15} aria-hidden="true"/>{x}</li>)}</ul>
      </PackageList>
      <a href="#project-brief" data-package={item.name} className="v2-package-cta">{p.cta} <ArrowDownLeft size={16} aria-hidden="true"/></a>
    </article>)}
      <article className="v2-package v2-package-custom">
        <span className="v2-package-n" aria-hidden="true">0{p.items.length + 1}</span>
        <h3>{p.custom.name}</h3>
        <p className="v2-package-price"><strong>{p.custom.price}</strong></p>
        <p className="v2-package-time">{p.custom.time}</p>
        <p className="v2-package-summary">{p.custom.summary}</p>
        <PackageList lang={lang} name={p.custom.name}><ul>{p.custom.includes.map(x => <li key={x}><Check size={15} aria-hidden="true"/>{x}</li>)}</ul></PackageList>
        <a href="#project-brief" data-package={p.custom.name} className="v2-package-cta">{p.custom.cta} <ArrowDownLeft size={16} aria-hidden="true"/></a>
      </article>
    </div>
    <p className="v2-packages-note cur-usd">{lang === "fa" ? withRate(p.note, lang) : p.noteUsd}</p>{lang === "fa" && <p className="v2-packages-note cur-irt">{p.noteIrt}</p>}
    <p className="v2-packages-calc"><span>نمی‌دانی کدام بسته به کارت می‌آید؟</span> <Link prefetch={false} href={localePath(lang, "/price/")}>با ۴ سؤال حساب کن <ArrowUpLeft size={15} aria-hidden="true"/></Link></p>
  </div></section>;
}
