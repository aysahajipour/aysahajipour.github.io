import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpLeft, Check, ChevronLeft } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n";
import { pad2 } from "@/lib/sections";
import "./showcase-redesign.css";

export const showcaseBase = [
  { slug: "restaurant", accent: "#ff9f8a" },
  { slug: "clinic", accent: "#8ae4cf" },
  { slug: "shop", accent: "#ff82ca" },
  { slug: "realestate", accent: "#9bb8ff" },
  { slug: "hotel", accent: "#ffd09b" },
  { slug: "fitness", accent: "#bb94ff" },
  { slug: "beauty", accent: "#f2b0b0" },
  { slug: "law", accent: "#e2c18a" },
  { slug: "interior", accent: "#f0a07c" },
  { slug: "education", accent: "#7fd6d0" },
] as const;

type Props = {
  t: Dictionary["showcase"];
  lang: Locale;
  index: number;
  onSelect?: (i: number) => void;
  onTabKey?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  /** Wraps the stage content (the interactive version animates it). */
  wrap?: (slug: string, children: ReactNode) => ReactNode;
};

/**
 * Markup of the home concept stage. It has no hooks, so the server renders it as plain HTML
 * and the interactive version (HomeShowcase) reuses it once it loads.
 */
export default function ShowcaseView({ t, lang, index, onSelect, onTabKey, wrap }: Props) {
  const items = showcaseBase.map((b, i) => ({ ...b, ...t.items[i], n: pad2(i + 1, lang), eyebrow: t.eyebrows[i] }));
  const total = pad2(items.length, lang);
  const active = items[index];
  const content = <>
    <div className="concept-header" aria-hidden="true"><span><i/> {active.eyebrow}</span><span>{t.concept} {active.n} / {total}</span></div>
    <div className="concept-layout">
      <div className="concept-copy">
        <span className="concept-eyebrow">{t.demoLabel} / {active.label}</span>
        <h3>{active.title}</h3>
        <p>{active.text}</p>
        <div className="concept-tags">{active.tags.map(tag => <span key={tag}><Check size={12} aria-hidden="true"/>{tag}</span>)}</div>
        {/* Full static demo lives in public/showcase; a plain anchor avoids the Next router. */}
        <a href={`/showcase/${active.slug}/index.html`} className="concept-cta" hrefLang="fa">{t.fullSite} {active.label} <ArrowUpLeft size={18} aria-hidden="true"/></a>
        <Link prefetch={false} href={`/demo?business=${active.slug}`} className="concept-cta concept-cta-secondary">{t.customize}</Link>
      </div>
      <div className={`concept-browser concept-${active.slug}`} role="img" aria-label={`${t.browserAria} ${active.label}`}>
        <div className="concept-browser-bar"><span><i/><i/><i/></span><small>{active.brand}</small><b>↗</b></div>
        <div className="concept-browser-body">
          <div className="concept-browser-copy"><span>{active.eyebrow}</span><strong>{active.mockTitle}</strong><p>{active.mockText}</p><small>{active.action} <ArrowUpLeft size={12}/></small></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="concept-art" aria-hidden="true"><img className="concept-thumb" src={`/demos/cartoon/${active.slug}-hero-thumb.webp`} alt="" width={240} height={240} loading="lazy" decoding="async"/><span className="concept-art-spark"/></div>
        </div>
        <div className="concept-browser-footer"><span>{active.tags[0]}</span><span>{active.tags[1]}</span><span>{active.tags[2]}</span></div>
      </div>
    </div>
    <div className="concept-bottom" aria-hidden="true"><span>{t.footerLine}</span><span>↗ {active.n} / {total}</span></div>
  </>;
  return <div className="v2-showcase showcase-redesign">
    <div className="v2-showcase-tabs" role="tablist" aria-label={t.tablistAria}>
      {items.map((item, i) => <button key={item.slug} id={`showcase-tab-${item.slug}`} type="button" role="tab" aria-selected={i === index} tabIndex={i === index ? 0 : -1} aria-controls="showcase-panel" data-index={i} onKeyDown={onTabKey} className={i === index ? "active" : ""} onClick={onSelect && (() => onSelect(i))}><span>{item.n}</span><strong>{item.label}</strong><ChevronLeft size={17} aria-hidden="true"/></button>)}
    </div>
    <div className="v2-showcase-panel" id="showcase-panel" role="tabpanel" aria-labelledby={`showcase-tab-${active.slug}`} tabIndex={0} style={{ "--concept-accent": active.accent } as CSSProperties}>
      {wrap ? wrap(active.slug, content) : <div className="v2-showcase-inner">{content}</div>}
    </div>
  </div>;
}
