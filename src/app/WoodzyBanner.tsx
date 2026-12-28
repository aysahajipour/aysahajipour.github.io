import { ArrowUpLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { woodzy } from "@/lib/woodzy";
import "./woodzy-banner.css";

/** Banner for Woodzy Home, the owner's own furniture shop. The whole card is one link that opens the shop itself.
 *  "noopener" without "noreferrer": the shop can see in its own statistics that the visitor came from here. */
export default function WoodzyBanner({ lang }: { lang: Locale }) {
  const t = woodzy.banner[lang];
  return <section className="wz" aria-label={woodzy.name}><div className="v2-wrap">
    <a className="wz-card" href={woodzy.url} target="_blank" rel="noopener">
      <span className="wz-room" aria-hidden="true">
        <picture>
          <source media="(max-width:760px)" srcSet="/work/woodzyhome-room-crimson-m.avif" type="image/avif"/>
          <source media="(max-width:760px)" srcSet="/work/woodzyhome-room-crimson-m.webp"/>
          <source srcSet="/work/woodzyhome-room-crimson.avif" type="image/avif"/>
          <img src="/work/woodzyhome-room-crimson.webp" alt="" width={1500} height={510} loading="lazy" decoding="async"/>
        </picture>
        <i className="wz-night"/>
      </span>
      <span className="wz-copy">
        <span className="wz-brand">
          <picture><source srcSet="/work/woodzyhome-mark.avif" type="image/avif"/><img src="/work/woodzyhome-mark.webp" alt="" width={248} height={120} loading="lazy" decoding="async"/></picture>
          <span><b dir="ltr">{woodzy.name}</b><small>{t.kind}</small></span>
        </span>
        <strong className="wz-title">{t.title}</strong>
        <span className="wz-text">{t.text}</span>
        <span className="wz-go"><span className="wz-button">{t.cta} <ArrowUpLeft size={18} aria-hidden="true"/></span><span className="wz-host" dir="ltr">{woodzy.host}</span></span>
      </span>
    </a>
  </div></section>;
}
