import type { CSSProperties } from "react";
import { toons, type ToonName } from "@/lib/toons";
import Pic from "./Pic";
import ToonArt from "./ToonArt";

/** Each sample site has its own pair of the site's colours behind its character, so neighbouring cards never look alike. */
const covers = {
  restaurant: ["#ff7ac3", "#7c4dff"],
  clinic: ["#5ad7ff", "#4c63ff"],
  shop: ["#6ff2c0", "#2f8fe0"],
  beauty: ["#c77dff", "#e0409a"],
  realestate: ["#8ea2ff", "#1fa9d6"],
  education: ["#5ad7ff", "#9a4dff"],
  hotel: ["#ff9ed4", "#5b6bff"],
  fitness: ["#6ff2c0", "#6a5cff"],
  law: ["#b794ff", "#3d6bff"],
  interior: ["#ff7ac3", "#3aa0f0"],
} satisfies Partial<Record<ToonName, [string, string]>>;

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
