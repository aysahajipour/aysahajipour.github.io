import { ArrowUpLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { woodzy } from "@/lib/woodzy";
import Pic from "./Pic";
import "./woodzy-banner.css";

/** Woodzy Home, the owner's own furniture shop, in the list of live sites at the top of the home page: a small banner
 *  that opens the shop itself. "noopener" without "noreferrer": the shop can see that the visitor came from here. */
export default function WoodzyBanner({ lang, live }: { lang: Locale; live: string }) {
  return <a className="wz-card" href={woodzy.url} target="_blank" rel="noopener">
    <span className="wz-room" aria-hidden="true"><Pic src="/work/woodzyhome-room.webp" alt="" width={560} height={280} decoding="async"/></span>
    <Pic className="wz-mark" src="/work/woodzyhome-mark.webp" alt="" width={248} height={120} decoding="async"/>
    <span className="wz-copy">
      <span className="wz-name"><b dir="ltr">{woodzy.name}</b> <i>{live}</i></span>
      <span className="wz-note">{woodzy.note[lang]}</span>
    </span>
    <ArrowUpLeft className="wz-arrow" size={18} aria-hidden="true"/>
  </a>;
}
