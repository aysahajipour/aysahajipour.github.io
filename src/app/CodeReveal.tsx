"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import type { Locale } from "@/i18n";
import "./code-reveal.css";

type Text = { label: string; code: string; result: string; brand: string; title: string; body: string; cta: string };
const text: Record<Locale, Text> = {
  fa: { label: "جابه‌جایی مرز بین کد و نتیجه", code: "کد", result: "نتیجه", brand: "رستوران ترنج", title: "امشب مهمان ما باشید.", body: "غذای تازه، میز آماده، رزرو در چند ثانیه.", cta: "رزرو میز" },
  en: { label: "Move the line between code and result", code: "Code", result: "Result", brand: "Toranj Restaurant", title: "Be our guest tonight.", body: "Fresh food, a table waiting, booked in seconds.", cta: "Book a table" },
  fr: { label: "Déplacer la limite entre code et résultat", code: "Code", result: "Résultat", brand: "Restaurant Toranj", title: "Ce soir, vous êtes nos invités.", body: "Une cuisine fraîche, une table prête, réservée en quelques secondes.", cta: "Réserver" },
  ar: { label: "حرّك الحد بين الكود والنتيجة", code: "الكود", result: "النتيجة", brand: "مطعم ترنج", title: "كونوا ضيوفنا الليلة.", body: "طعام طازج وطاولة جاهزة، والحجز في ثوانٍ.", cta: "احجز طاولة" },
};

type Token = [kind: "purple" | "white" | "yellow" | "blue" | "orange" | "green" | "muted", text: string];
const lines: Token[][] = [
  [["purple", "export default function "], ["yellow", "Hero"], ["white", "() {"]],
  [["purple", "  return "], ["white", "("]],
  [["muted", "    <"], ["blue", "section"], ["orange", " className"], ["muted", "="], ["green", '"hero"'], ["muted", ">"]],
  [["muted", "      <"], ["yellow", "Image"], ["orange", " src"], ["muted", "="], ["green", '"/restaurant.webp"'], ["orange", " fill"], ["muted", " />"]],
  [["muted", "      <"], ["blue", "small"], ["muted", ">"], ["white", "{brand}"], ["muted", "</"], ["blue", "small"], ["muted", ">"]],
  [["muted", "      <"], ["blue", "h1"], ["muted", ">"], ["white", "{title}"], ["muted", "</"], ["blue", "h1"], ["muted", ">"]],
  [["muted", "      <"], ["blue", "p"], ["muted", ">"], ["white", "{body}"], ["muted", "</"], ["blue", "p"], ["muted", ">"]],
  [["muted", "      <"], ["yellow", "BookButton"], ["orange", " glow"], ["muted", ">"]],
  [["white", "        {cta}"]],
  [["muted", "      </"], ["yellow", "BookButton"], ["muted", ">"]],
  [["muted", "    </"], ["blue", "section"], ["muted", ">"]],
  [["white", "  );"]],
  [["white", "}"]],
];

/** The same hero section twice, as code and as the finished page, with a line to drag between them.
 *  The line is a native range input, so it also works with the keyboard and touch. */
export default function CodeReveal({ lang }: { lang: Locale }) {
  const t = text[lang];
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [at, setAt] = useState(50);

  // One slow sweep when it first comes into view shows that the line moves.
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const from = performance.now();
      const sweep = (now: number) => {
        const p = Math.min(1, (now - from) / 2200);
        if (touched.current) return;
        setAt(50 + Math.sin(p * Math.PI * 2) * 32 * (1 - p * .35));
        if (p < 1) frame = requestAnimationFrame(sweep); else setAt(50);
      };
      frame = requestAnimationFrame(sweep);
    }, { threshold: .55 });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return <div className="code-reveal" ref={box} dir="ltr" style={{ "--at": `${at}%` } as React.CSSProperties}>
    <div className="code-reveal-bar" aria-hidden="true"><i/><i/><i/><span>Hero.tsx</span><b>{t.code}</b><b>{t.result}</b></div>
    <div className="code-reveal-stage">
      <div className="code-reveal-code" aria-hidden="true">{lines.map((line, i) => <div key={i}><small>{i + 1}</small><code>{line.map(([kind, s], j) => <span className={`syntax-${kind}`} key={j}>{s}</span>)}</code></div>)}</div>
      <div className="code-reveal-result" aria-hidden="true" dir={lang === "fa" || lang === "ar" ? "rtl" : "ltr"}>
        <img src="/demos/cartoon/restaurant-hero-1100.webp" alt="" loading="lazy" decoding="async"/>
        <div><small>{t.brand}</small><strong>{t.title}</strong><p>{t.body}</p><span>{t.cta}</span></div>
      </div>
      <span className="code-reveal-line" aria-hidden="true"><i><MoveHorizontal size={18}/></i></span>
      <input type="range" min={0} max={100} value={Math.round(at)} aria-label={t.label} onPointerDown={() => { touched.current = true; }} onKeyDown={() => { touched.current = true; }} onChange={e => setAt(Number(e.target.value))}/>
    </div>
  </div>;
}
