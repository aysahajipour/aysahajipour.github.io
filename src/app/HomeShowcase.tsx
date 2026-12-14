"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpLeft, Check, ChevronLeft } from "lucide-react";
import type { Dictionary } from "@/i18n";
import "./showcase-redesign.css";

const base = [
  { slug: "restaurant", n: "01", eyebrow: "FOOD / RESERVATION", accent: "#ff9f8a" },
  { slug: "clinic", n: "02", eyebrow: "HEALTH / TRUST", accent: "#8ae4cf" },
  { slug: "shop", n: "03", eyebrow: "COMMERCE / PRODUCT", accent: "#ff82ca" },
  { slug: "realestate", n: "04", eyebrow: "PROPERTY / DISCOVERY", accent: "#9bb8ff" },
  { slug: "hotel", n: "05", eyebrow: "TRAVEL / BOOKING", accent: "#ffd09b" },
  { slug: "fitness", n: "06", eyebrow: "FITNESS / COACHING", accent: "#bb94ff" },
] as const;

export default function HomeShowcase({ t }: { t: Dictionary["showcase"] }) {
  const items = base.map((b, i) => ({ ...b, ...t.items[i] }));
  const [index, setIndex] = useState(2);
  const reduceMotion = useReducedMotion();
  const active = items[index];
  return <div className="v2-showcase showcase-redesign">
    <div className="v2-showcase-tabs" role="tablist" aria-label={t.tablistAria}>
      {items.map((item, i) => <button key={item.slug} type="button" role="tab" aria-selected={i === index} aria-controls="showcase-panel" className={i === index ? "active" : ""} onClick={() => setIndex(i)}><span>{item.n}</span><strong>{item.label}</strong><ChevronLeft size={17}/></button>)}
    </div>
    <div className="v2-showcase-panel" id="showcase-panel" role="tabpanel" style={{ "--concept-accent": active.accent } as CSSProperties}>
      <AnimatePresence mode="wait">
        <motion.div key={active.slug} className="v2-showcase-inner" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: "easeOut" }}>
          <div className="concept-header"><span><i/> PIXEL / {active.eyebrow}</span><span>CONCEPT {active.n} / 06</span></div>
          <div className="concept-layout">
            <div className="concept-copy">
              <span className="concept-eyebrow">{t.demoLabel} / {active.label}</span>
              <h3>{active.title}</h3>
              <p>{active.text}</p>
              <div className="concept-tags">{active.tags.map(tag => <span key={tag}><Check size={12}/>{tag}</span>)}</div>
              {/* Full static demo lives in public/showcase; a plain anchor avoids the Next router. */}
              <a href={`/showcase/${active.slug}/index.html`} className="concept-cta" hrefLang="fa">{t.fullSite} {active.label} <ArrowUpLeft size={18}/></a>
              <Link href={`/demo?business=${active.slug}`} className="concept-cta concept-cta-secondary">{t.customize}</Link>
            </div>
            <div className={`concept-browser concept-${active.slug}`} role="img" aria-label={`${t.browserAria} ${active.label}`}>
              <div className="concept-browser-bar"><span><i/><i/><i/></span><small>{active.brand}</small><b>↗</b></div>
              <div className="concept-browser-body">
                <div className="concept-browser-copy"><span>{active.eyebrow}</span><strong>{active.mockTitle}</strong><p>{active.mockText}</p><small>{active.action} <ArrowUpLeft size={12}/></small></div>
                <div className="concept-art" aria-hidden="true"><span className="concept-art-main"/><span className="concept-art-detail"/><span className="concept-art-spark"/></div>
              </div>
              <div className="concept-browser-footer"><span>{active.tags[0]}</span><span>{active.tags[1]}</span><span>{active.tags[2]}</span></div>
            </div>
          </div>
          <div className="concept-bottom"><span>DESIGNED FOR THE BUSINESS, BUILT FOR THE PERSON.</span><span>↗ {active.n} / 06</span></div>
        </motion.div>
      </AnimatePresence>
    </div>
  </div>;
}
