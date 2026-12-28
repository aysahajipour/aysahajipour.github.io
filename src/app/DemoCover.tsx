import type { CSSProperties } from "react";
import { demoColours } from "@/lib/demoColours";
import { toons, type ToonName } from "@/lib/toons";
import Pic from "./Pic";
import ToonArt from "./ToonArt";

const covers = demoColours satisfies Partial<Record<ToonName, readonly [string, string]>>;

const cover = (slug: string) => (slug in covers ? slug : "restaurant") as keyof typeof covers;

/** The two colours behind a sample site's character, as CSS variables. */
export const coverColours = (slug: string) => ({ "--a": covers[cover(slug)][0], "--b": covers[cover(slug)][1] }) as CSSProperties;

/** The head of the same character, for small round pictures such as the tabs. */
export function DemoFace({ slug }: { slug: string }) {
  const name = cover(slug);
  const [a, b] = covers[name];
  return <span className={`dc-face dc-face-${name}`} aria-hidden="true" style={{ "--a": a, "--b": b } as CSSProperties}><Pic src={`/toons/${name}-face.webp`} alt="" width={toons[name].layers[0].w} height={toons[name].layers[0].h} loading="lazy" decoding="async"/></span>;
}

/** The picture of a sample site everywhere outside the sample itself: a cartoon of the people the site is for. */
export default function DemoCover({ slug, tiles, sizes = "(max-width:640px) 29vw, 260px" }: { slug: string; tiles?: readonly string[]; sizes?: string }) {
  const name = cover(slug);
  const [a, b] = covers[name];
  return <div className="dc" aria-hidden="true" style={{ "--a": a, "--b": b } as CSSProperties}>
    <div className="dc-art"><ToonArt name={name} sizes={sizes}/></div>
    {tiles && <ul className="dc-tiles">{tiles.slice(0, 3).map(t => <li key={t}>{t}</li>)}</ul>}
  </div>;
}
