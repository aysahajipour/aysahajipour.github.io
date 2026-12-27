"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { demos, demoShot, demoSite } from "@/lib/demos";
import { calm, EASE } from "./motion";
import "./hero-brackets.css";

const names: Record<Exclude<Locale, "fa">, string[]> = {
  en: ["Restaurant", "Clinic", "Shop", "Beauty salon", "Real estate", "School", "Hotel", "Gym", "Law firm", "Interior design"],
  fr: ["Restaurant", "Clinique", "Boutique", "Salon de beauté", "Immobilier", "École", "Hôtel", "Salle de sport", "Cabinet d’avocat", "Architecture d’intérieur"],
  ar: ["مطعم", "عيادة", "متجر", "صالون تجميل", "عقارات", "معهد", "فندق", "نادٍ رياضي", "مكتب محاماة", "تصميم داخلي"],
};
const words: Record<Locale, { sample: string; next: string; prev: string; hint: string; open: string }> = {
  fa: { sample: "سایت نمونه", next: "نمونه‌ی بعدی", prev: "نمونه‌ی قبلی", hint: "روی < یا > بزن تا سایت کسب‌وکار بعدی را ببینی.", open: "باز کردن سایت نمونه‌ی" },
  en: { sample: "Sample site", next: "Next sample", prev: "Previous sample", hint: "Tap < or > to see the next business.", open: "Open the sample site:" },
  fr: { sample: "Site d’exemple", next: "Exemple suivant", prev: "Exemple précédent", hint: "Touchez < ou > pour voir l’activité suivante.", open: "Ouvrir le site d’exemple :" },
  ar: { sample: "موقع نموذجي", next: "النموذج التالي", prev: "النموذج السابق", hint: "اضغط < أو > لرؤية النشاط التالي.", open: "افتح الموقع النموذجي:" },
};
/** It moves on by itself this many times, then waits for the visitor. */
const AUTO = 2;

/**
 * The brand mark </> as the opening scene: the two brackets slide apart and a real sample site appears between them.
 * The brackets are also the previous/next buttons. The first opening is plain CSS, so it plays before any script loads.
 */
export default function HeroBrackets({ lang }: { lang: Locale }) {
  const t = words[lang];
  const rtl = lang === "fa" || lang === "ar";
  const [at, setAt] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const touched = useRef(false);
  const name = (i: number) => lang === "fa" ? demos[i].name : names[lang][i];

  const move = useCallback(async (from: number, step: 1 | -1) => {
    const el = row.current;
    if (!el || busy.current) return;
    const next = (from + step + demos.length) % demos.length;
    busy.current = true;
    try {
      const picture = new Image();
      picture.src = demoShot(demos[next].slug);
      // A slow connection must not leave the brackets shut: change the picture anyway after a moment.
      await Promise.race([picture.decode().catch(() => {}), new Promise(done => setTimeout(done, 1500))]);
      const [left, site, right] = Array.from(el.children) as HTMLElement[];
      const gap = site.offsetWidth / 2 + 6;
      const run = (open: boolean) => {
        const o: KeyframeAnimationOptions = { duration: open ? 460 : 220, easing: open ? EASE : "cubic-bezier(.5,0,.8,.4)", fill: "both" };
        const order = <T,>(shut: T, wide: T) => open ? [shut, wide] : [wide, shut];
        return [
          left.animate({ transform: order(`translateX(${gap}px)`, "none") }, o),
          right.animate({ transform: order(`translateX(${-gap}px)`, "none") }, o),
          site.animate({ clipPath: order("inset(0 50% round 12px)", "inset(0 0% round 12px)") }, o),
        ];
      };
      const still = calm();
      const closing = still ? [] : run(false);
      await Promise.all(closing.map(a => a.finished));
      setAt(next);
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      closing.forEach(a => a.cancel());
      if (!still) await Promise.all(run(true).map(a => a.finished.then(() => a.cancel())));
    } finally { busy.current = false; }
  }, []);

  // A quiet hint that there is more to see: two changes on its own, only while the scene is on screen.
  useEffect(() => {
    if (at >= AUTO || touched.current || calm()) return;
    const timer = window.setTimeout(() => {
      const box = row.current?.getBoundingClientRect();
      if (touched.current || document.hidden || !box || box.bottom < 80 || box.top > window.innerHeight - 80 || document.documentElement.classList.contains("mm-locked")) return;
      void move(at, 1);
    }, at ? 3400 : 4600);
    return () => window.clearTimeout(timer);
  }, [at, move]);

  const press = (step: 1 | -1) => { touched.current = true; void move(at, step); };
  const leftIsNext = rtl;
  const bracket = (side: "left" | "right") => <button type="button" className={`hb-bracket hb-${side}`} onClick={() => press((side === "left") === leftIsNext ? 1 : -1)} aria-label={(side === "left") === leftIsNext ? t.next : t.prev}>
    <svg viewBox="0 0 40 96" aria-hidden="true"><path d={side === "left" ? "M33 6 9 48l24 42" : "M7 6l24 42L7 90"}/></svg>
  </button>;

  return <div className="hb">
    <div className="hb-row" ref={row} dir="ltr">
      {bracket("left")}
      <a className="hb-site" href={demoSite(demos[at].slug)} dir={rtl ? "rtl" : "ltr"} aria-label={`${t.open} ${name(at)}`} onPointerDown={() => { touched.current = true; }}>
        <span className="hb-bar"><strong>{name(at)}</strong><small>{t.sample} <ArrowUpLeft size={13} aria-hidden="true"/></small></span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={demoShot(demos[at].slug)} alt="" width={800} height={500} decoding="async" fetchPriority="high"/>
      </a>
      {bracket("right")}
    </div>
    <p className="hb-hint">{t.hint}</p>
  </div>;
}
