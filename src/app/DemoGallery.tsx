"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, ChevronDown, Lock, Palette } from "lucide-react";
import { demos, demoShot, demoSite } from "@/lib/demos";
import { hasDemoSession } from "@/lib/demoAccess";
import { num } from "@/lib/skills";

/** How many cards show before "more" is pressed: phones see the first PHONE, wider screens the first WIDE (CSS hides the rest). */
const PHONE = 4;
const WIDE = 6;

/** Persian home page: the sample sites as picture cards. Every card says whose site it is, what it does and opens it. */
export default function DemoGallery() {
  const [all, setAll] = useState(false);
  const [locked, setLocked] = useState(false);
  const [brand, setBrand] = useState("");
  const name = brand.trim();
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => { setLocked(!hasDemoSession()); }, []);

  function showAll() {
    // The button disappears, so keyboard focus moves to the first card it revealed.
    const hidden = Array.from(grid.current?.children ?? []).find(el => getComputedStyle(el).display === "none");
    setAll(true);
    requestAnimationFrame(() => hidden?.querySelector("a")?.focus({ preventScroll: true }));
  }

  return <>
    <label className="dg-name"><span>اسم کسب‌وکارت را بنویس تا روی نمونه‌ها ببینی</span>
      <input value={brand} onChange={e => setBrand(e.target.value)} maxLength={30} placeholder="مثلاً کافه نارنج" autoComplete="organization" enterKeyHint="done" onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}/>
    </label>
    <ul ref={grid} className={`dg-grid${all ? " is-all" : ""}`}>{demos.map((d, i) => <li key={d.slug} className={`dg-card${i >= WIDE ? " dg-extra" : i >= PHONE ? " dg-extra-phone" : ""}`}>
      <a href={demoSite(d.slug)} className="dg-shot" tabIndex={-1} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={demoShot(d.slug)} alt="" width={800} height={500} loading="lazy" decoding="async"/>
        {name && <span className="dg-sign" dir="auto">{name}</span>}
      </a>
      <div className="dg-text">
        <h3>سایت {d.name}</h3>
        <p>{d.does}</p>
        <div className="dg-actions">
          <a href={demoSite(d.slug)} className="dg-open">دیدن سایت<span className="sr-only"> نمونه‌ی {d.name}</span> <ArrowUpLeft size={17} aria-hidden="true"/></a>
          <Link prefetch={false} href={`/demo/?business=${d.slug}${name ? `&name=${encodeURIComponent(name)}` : ""}`} className="dg-try"><Palette size={16} aria-hidden="true"/> با اسم و رنگ خودم<span className="sr-only">، سایت {d.name}</span></Link>
        </div>
      </div>
    </li>)}</ul>
    {!all && <button type="button" className="dg-more" onClick={showAll}>
      <span className="dg-more-phone">دیدن {num(demos.length - PHONE, "fa")} نمونه‌ی دیگر</span>
      <span className="dg-more-wide">دیدن {num(demos.length - WIDE, "fa")} نمونه‌ی دیگر</span>
      <ChevronDown size={18} aria-hidden="true"/>
    </button>}
    {locked && <p className="dg-lock"><Lock size={15} aria-hidden="true"/> برای باز کردن نمونه‌ها یک ثبت‌نام رایگان لازم است؛ کمتر از یک دقیقه.</p>}
  </>;
}
