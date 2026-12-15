import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n";
import { pad2 } from "@/lib/sections";
import { showcaseBase } from "./ShowcaseView";

/** Card shape in the bento grid, in the order of showcaseBase. */
const shapes = ["big", "tall", "", "tall", "", "wide", "wide", "tall", "tall", "wide"] as const;

/**
 * All ten demos at once, as a bento grid of real screenshots.
 * Hovering (or focusing) a card slowly scrolls its long screenshot, so each site's own layout shows.
 * Pure markup and CSS: no client JavaScript.
 */
export default function ShowcaseBento({ t, lang }: { t: Dictionary["showcase"]; lang: Locale }) {
  return <div className="demo-bento">
    {showcaseBase.map((b, i) => {
      const item = t.items[i];
      return <article key={b.slug} className={`demo-bento-card ${shapes[i] ?? ""}`} style={{ "--card-accent": b.accent } as CSSProperties}>
        {/* Full static demo lives in public/showcase; a plain anchor avoids the Next router. */}
        <a href={`/showcase/${b.slug}/index.html`} hrefLang="fa" className="demo-bento-link" aria-label={`${t.fullSite} ${item.label}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/showcase/tall/${b.slug}.webp`} alt="" width={640} height={1280} loading="lazy" decoding="async"/>
        </a>
        <div className="demo-bento-info">
          <span className="demo-bento-num">{pad2(i + 1, lang)}</span>
          <div><strong>{item.label}</strong><p>{item.title}</p></div>
          <ArrowUpLeft className="demo-bento-arrow" size={18} aria-hidden="true"/>
        </div>
        <Link prefetch={false} href={`/demo?business=${b.slug}`} className="demo-bento-customize">{t.customize}</Link>
      </article>;
    })}
  </div>;
}
