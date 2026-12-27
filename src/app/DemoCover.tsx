import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { Levels, Mirror, PlotMap, Rings, Room, Rooms, Scales, SeatPlan, Shelf, Week } from "./HeroArt";

const ice = "var(--ct-lime)", rose = "var(--sx-key)", violet = "var(--ct-amber)", blue = "var(--ct-sky)";
const covers: Record<string, { color: string; art: (lang: Locale) => React.ReactNode }> = {
  restaurant: { color: rose, art: () => <SeatPlan/> },
  clinic: { color: ice, art: lang => <Week lang={lang}/> },
  shop: { color: violet, art: () => <Shelf/> },
  beauty: { color: rose, art: () => <Mirror/> },
  realestate: { color: ice, art: () => <PlotMap/> },
  education: { color: violet, art: () => <Levels/> },
  hotel: { color: blue, art: () => <Rooms/> },
  fitness: { color: rose, art: () => <Rings/> },
  law: { color: violet, art: () => <Scales/> },
  interior: { color: ice, art: () => <Room/> },
};

/** The picture of a sample site everywhere outside the sample itself: what the site does, drawn in the colours of this site. */
export default function DemoCover({ slug, lang = "fa", tiles }: { slug: string; lang?: Locale; tiles?: readonly string[] }) {
  const cover = covers[slug] ?? covers.restaurant;
  return <div className="dc" aria-hidden="true" style={{ "--a": cover.color } as CSSProperties}>
    <div className="dc-bar"><i/><i/><i/><b/></div>
    <div className="dc-art">{cover.art(lang)}</div>
    {tiles && <ul className="dc-tiles">{tiles.slice(0, 3).map(t => <li key={t}>{t}</li>)}</ul>}
  </div>;
}
