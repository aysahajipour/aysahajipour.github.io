import type { CSSProperties } from "react";
import { toons, type Toon, type ToonName } from "@/lib/toons";
import "./toon-art.css";

/** A cartoon in layers: the character sways, the things around it float. Purely decorative, so it has no alt text. */
export default function ToonArt({ name, sizes }: { name: ToonName; sizes: string }) {
  const toon: Toon = toons[name];
  return <span className={`toon toon-${name}`} aria-hidden="true" style={{ "--ratio": toon.w / toon.h } as CSSProperties}>
    <span className="toon-stage">
      {toon.layers.map((l, i) => {
        const share = l.w / toon.w;
        // eslint-disable-next-line @next/next/no-img-element
        return <img key={i} className={i === 0 ? "toon-who" : "toon-thing"} src={`/toons/${name}-${i}-s.webp`} srcSet={`/toons/${name}-${i}-s.webp ${Math.round(toon.w / 2)}w, /toons/${name}-${i}.webp ${toon.w}w`} sizes={sizes} alt="" width={l.w} height={l.h} loading="lazy" decoding="async"
          style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${share * 100}%`, "--i": i } as CSSProperties}/>;
      })}
    </span>
  </span>;
}
