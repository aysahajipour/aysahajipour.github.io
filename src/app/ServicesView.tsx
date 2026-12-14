import { ArrowUpLeft, Code2, Gauge, Layers3, ServerCog } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n";
import { pad2 } from "@/lib/sections";
import "./services-showcase.css";

const base = [
  { n: "01", icon: Layers3, kind: "site" },
  { n: "02", icon: Code2, kind: "product" },
  { n: "03", icon: ServerCog, kind: "system" },
  { n: "04", icon: Gauge, kind: "growth" },
] as const;
type Visual = Dictionary["services"]["visual"];

function ServiceVisual({ kind, v }: { kind: typeof base[number]["kind"]; v: Visual }) {
  return <div className={`service-visual service-visual-${kind}`} aria-hidden="true">
    {kind === "site" && <div className="service-mini-browser"><div className="service-mini-bar"><i/><i/><i/><span>{v.brand}</span></div><div className="service-mini-hero"><div><b/><b/><small/></div><span>✳</span></div><div className="service-mini-tiles"><i/><i/><i/></div></div>}
    {kind === "product" && <div className="service-mini-product"><div><span>{v.ordersToday}</span><strong>{v.orders}</strong><small>{v.growing}</small></div><div className="service-mini-chart"><i/><i/><i/><i/><i/><i/></div></div>}
    {kind === "system" && <div className="service-mini-system"><span>{v.siteForm}</span><b>↔</b><strong>API</strong><b>↔</b><span>{v.data}</span><small>{v.status}</small></div>}
    {kind === "growth" && <div className="service-mini-growth"><div className="service-mini-score">{v.score}<small>{v.speed}</small></div><div><strong>{v.searchReady}</strong><span/><span/><span/></div></div>}
  </div>;
}

/** Markup of the services section; no hooks, so the server renders it as HTML and the client version reuses it. */
export default function ServicesView({ t, kicker, lang, selected = 0, onSelect }: { t: Dictionary["services"]; kicker: string; lang: Locale; selected?: number; onSelect?: (i: number) => void }) {
  const services = base.map((b, i) => ({ ...b, ...t.items[i], n: pad2(i + 1, lang) }));
  const current = services[selected];
  return <section className="v2-services services-showcase" id="services" aria-labelledby="services-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{t.label}</span></div>
    <div className="v2-services-heading"><h2 id="services-title">{t.titleA} <em>{t.titleB}</em></h2><p>{t.body}</p></div>
    <div className="services-interactive"><div className="services-options" role="group" aria-label={t.groupAria}>{services.map((service, index) => { const Icon = service.icon; return <button type="button" data-index={index} aria-pressed={selected === index} className={selected === index ? "active" : ""} key={service.n} onClick={onSelect && (() => onSelect(index))}><span className="service-option-number">{service.n}</span><Icon size={19} strokeWidth={1.7}/><span className="service-option-copy"><strong>{service.title}</strong><small>{service.subtitle}</small></span><ArrowUpLeft size={17}/></button>; })}</div>
      <div className="service-feature" aria-live="polite" key={current.n}><div className="service-feature-copy"><span>{t.serviceWord} {current.n} / {current.title}</span><h3>{current.headline}</h3><p>{current.body}</p><div className="service-deliverables"><strong>{t.deliverables}</strong>{current.outputs.map(item => <span key={item}>✳ {item}</span>)}</div><a href="#project-brief">{t.request} <ArrowUpLeft size={16}/></a></div><ServiceVisual kind={current.kind} v={t.visual}/></div>
    </div>
  </div></section>;
}
