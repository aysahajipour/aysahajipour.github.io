"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type TouchEvent } from "react";
import { ArrowLeft, Pause, Play } from "lucide-react";
import { askAccount } from "@/lib/askAccount";
import { demoBySlug, demos, lookShot, type Business } from "@/lib/demos";
import { LTR, to } from "@/i18n/edition";
import { DemoFace } from "../../DemoCover";
import Pic from "../../Pic";
import { businesses } from "./demoContent";
import "./first-look.css";

const STAY = 3800;
const light = (src: string) => src.replace(/webp$/, "avif");
const calm = () => window.matchMedia("(prefers-reduced-motion:reduce)").matches;
export type FirstChoice = { business: Business; look: number; name: string };

/** The address of the demo studio with this choice in it. */
export function choiceUrl({ business, look, name }: FirstChoice) {
  const query = new URLSearchParams({ business });
  if (name) query.set("name", name);
  if (look > 1) query.set("look", String(look));
  return to(`/demo/?${query}`);
}

/** One design in its frame: as a phone shows it on phones; wide, with the phone beside it, elsewhere. */
function Shot({ slug, look, first }: { slug: string; look: number; first: boolean }) {
  const phone = lookShot(slug, look, true), wide = lookShot(slug, look), narrow = "(max-width:760px)";
  return <picture className="pic">
    <source media={narrow} srcSet={light(phone)} type="image/avif" width={390} height={700} /><source media={narrow} srcSet={phone} width={390} height={700} />
    <source srcSet={light(wide)} type="image/avif" />
    <img src={wide} alt="" width={800} height={480} fetchPriority={first ? "high" : "low"} decoding="async" draggable={false} />
  </picture>;
}

/**
 * What a visitor sees first on /demo/: real designs for their own kind of business, with their own name on the frame.
 * It turns its own pages until someone takes over. Opening a site asks a signed-out visitor for the free account and
 * then goes on to exactly this choice; `onOpen` is for those who are in already.
 */
export default function FirstLook({ start, onOpen, onChange }: { start?: Partial<FirstChoice>; onOpen?: (choice: FirstChoice) => void; onChange?: (choice: FirstChoice) => void }) {
  const [business, setBusiness] = useState<Business>(start?.business ?? "clinic");
  const [look, setLook] = useState(start?.look ?? 1);
  const [name, setName] = useState(start?.name ?? "");
  const [playing, setPlaying] = useState(false);
  /** Until the visitor chooses a business, the show goes on to the next kind after its three designs. */
  const [touring, setTouring] = useState(!start?.business);
  const box = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null), from = useRef(0);
  const sample = demoBySlug(business) ?? demos[0], chosen = sample.looks[look - 1];
  const shown = name.trim() || businesses[business].name;

  useEffect(() => { if (!calm()) setPlaying(true); }, []);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const at = box.current?.getBoundingClientRect();
      const away = document.hidden || document.documentElement.classList.contains("mm-locked") || !at || at.bottom < 80 || at.top > window.innerHeight;
      if (away) return;
      if (look < 3) setLook(look + 1);
      else {
        setLook(1);
        if (touring) setBusiness(demos[(demos.findIndex(d => d.slug === business) + 1) % demos.length].slug);
      }
    }, STAY);
    return () => window.clearInterval(id);
  }, [playing, touring, look, business]);
  // The chosen kind stays in view in the row; only the row moves, never the page.
  useEffect(() => {
    const row = rail.current, on = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!row || !on || row.scrollWidth <= row.clientWidth) return;
    const a = row.getBoundingClientRect(), b = on.getBoundingClientRect();
    row.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: calm() ? "instant" : "smooth" });
  }, [business]);

  function tell(next: Partial<FirstChoice>) { onChange?.({ business, look, name: name.trim(), ...next }); }
  function pick(next: Business) { setTouring(false); setBusiness(next); setLook(1); tell({ business: next, look: 1 }); }
  function show(next: number) { setPlaying(false); setTouring(false); setLook(next); tell({ look: next }); }
  function swipe(e: TouchEvent) {
    const moved = (e.changedTouches[0].clientX - from.current) * (LTR ? -1 : 1);
    if (Math.abs(moved) > 40) show((look - 1 + (moved > 0 ? 1 : 2)) % 3 + 1);
  }

  const href = choiceUrl({ business, look, name: name.trim() });
  function open(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (onOpen) { e.preventDefault(); onOpen({ business, look, name: name.trim() }); }
    else if (askAccount({ next: href, name: name.trim() || sample.name })) e.preventDefault();
  }

  return <div className="fl" ref={box}>
    <header className="studio-title">
      <h1>سایتت را <em>همین حالا</em> ببین</h1>
      <p>کسب‌وکارت را انتخاب کن و اسمش را بنویس.</p>
    </header>

    <div className="fl-kinds" ref={rail} role="group" aria-label="نوع کسب‌وکار">
      {demos.map(d => <button key={d.slug} type="button" aria-pressed={d.slug === business} onClick={() => pick(d.slug)}><DemoFace slug={d.slug} /><span>{d.name}</span></button>)}
    </div>

    <label className="fl-name"><span className="sr-only">اسم کسب‌وکارت</span>
      <input value={name} maxLength={30} placeholder="اسم کسب‌وکارت را بنویس" autoComplete="organization" enterKeyHint="done"
        onFocus={() => setTouring(false)}
        onChange={e => { setName(e.target.value); tell({ name: e.target.value.trim() }); }}
        onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} />
    </label>

    <div className="fl-stage" role="group" aria-label="سه طراحی این سایت" onTouchStart={e => { from.current = e.touches[0].clientX; }} onTouchEnd={swipe}>
      {sample.looks.map((l, i) => {
        // Where this design stands: in front (0), or waiting on either side.
        const place = (i + 1 - look + 4) % 3 - 1;
        return <button key={`${business}-${i}`} type="button" className="fl-card" data-place={place} style={{ "--o": place } as CSSProperties} aria-pressed={!place} aria-label={l.name} onClick={e => (place ? show(i + 1) : open(e))}>
          <span className="fl-bar" aria-hidden="true"><i /><b key={name ? "own" : "sample"}>{shown}</b></span>
          <Shot slug={sample.slug} look={i + 1} first={!place} />
          {!place && <span className="fl-phone" aria-hidden="true"><Pic src={lookShot(sample.slug, i + 1, true)} alt="" width={390} height={700} loading="lazy" decoding="async" /></span>}
        </button>;
      })}
    </div>

    <div className="fl-foot">
      <p className="fl-about"><strong>{chosen.name}</strong><span>{name.trim() ? "بازش که کنی، اسمت روی خود سایت هم هست." : chosen.feel}</span></p>
      <button type="button" className="fl-pause" aria-label={playing ? "توقف نمایش" : "پخش نمایش"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}</button>
      <a href={href} className="studio-main" onClick={open}>بازش کن و داخلش بگرد <ArrowLeft size={18} aria-hidden="true" /></a>
    </div>
  </div>;
}
