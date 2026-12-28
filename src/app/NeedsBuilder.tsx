"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft, Bell, Bot, Check, CreditCard, Languages, PanelsTopLeft, PencilLine, Search, Send, Sparkles, type LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n";
import { saveBriefDraft } from "@/lib/leads";
import { needs, needsCopy, type NeedId } from "@/lib/needs";
import type { PackageId } from "@/lib/packages";
import "./needs-builder.css";

const icons: Record<NeedId, LucideIcon> = { shop: CreditCard, ai: Bot, google: Search, panel: PanelsTopLeft, lang: Languages, bot: Send };
const rank: PackageId[] = ["landing", "business", "platform"];
/** Name, delivery time and starting price of each package, already in the page's language and currency. */
export type TierText = { name: string; time: string; price: string };

/** A sample site drawn in HTML; every need that is on adds its own piece to it. */
function Scene({ lang, on }: { lang: Locale; on: NeedId[] }) {
  const s = needsCopy[lang].scene;
  const has = (id: NeedId) => on.includes(id) ? "is-on" : "";
  return <div className="nb-scene" aria-hidden="true">
    <div data-need="google" className={`nb-search ${has("google")}`}><p><Search size={15}/><span className="nb-type">{s.search}</span></p><div><b>{s.brand}</b><small>{s.result}</small></div></div>
    <div className="nb-site">
      <div className="nb-top"><i/><i/><i/></div>
      <div className="nb-head"><b><Sparkles size={14}/>{s.brand}</b><span data-need="lang" className={`nb-lang ${has("lang")}`}><i>{s.langs[0]}</i><i>{s.langs[1]}</i></span><em/><em/></div>
      <div className={`nb-hero ${has("lang")}`}>
        <strong><span>{s.hello}</span><span lang={s.langs[1].toLowerCase()}>{s.helloOther}</span></strong>
        <u/><u/>
        <button type="button" tabIndex={-1}><span>{s.button}</span><span>{s.buttonOther}</span></button>
      </div>
      <div data-need="shop" className={`nb-goods ${has("shop")}`}>{[0, 1, 2].map(i => <div key={i}><svg viewBox="0 0 60 46">{i === 0 ? <path d="M22 44V20l4-5V6h8v9l4 5v24z"/> : i === 1 ? <path d="M14 44V22h32v22zM17 22v-7h26v7z"/> : <path d="M20 44V16h20v28zM25 16V6h10v10z"/>}</svg><u/><span className="nb-buy">{s.buy}</span></div>)}</div>
    </div>
    <div className={`nb-paid ${has("shop")}`}><i><Check size={16} strokeWidth={3}/></i>{s.paid}</div>
    <div data-need="panel" className={`nb-panel ${has("panel")}`}><b><PencilLine size={14}/>{s.panel}</b><span><i/><i/><i/><i/><i/></span><small><Check size={12} strokeWidth={3}/>{s.edit}</small></div>
    <div data-need="ai" className={`nb-chat ${has("ai")}`}><p>{s.ask}</p><p><Bot size={14}/><span>{s.answer}</span></p></div>
    <div data-need="bot" className={`nb-note ${has("bot")}`}><i><Bell size={16}/></i><span><b>{s.bot}</b><small>{s.report}</small></span></div>
  </div>;
}

/**
 * «چه کاری برایت انجام می‌دهم»: the visitor switches on what the business needs, the sample site gets that piece at once,
 * and the smallest fitting package shows its starting price. The choice goes along to the order form.
 * By itself the scene switches the needs on one after another until the site is complete, only while it is on screen;
 * it leaves the visitor's own choice and its price alone.
 */
export default function NeedsBuilder({ lang, tiers }: { lang: Locale; tiers: Record<PackageId, TierText> }) {
  const t = needsCopy[lang];
  const box = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<NeedId[]>([]);
  /** The show runs by itself; a tap stops it and the visitor's own choice stands alone for a while. */
  const [auto, setAuto] = useState(true);
  /** How many needs the show has switched on so far. */
  const [demo, setDemo] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (!e.isIntersecting) return;
      // One need after another; the finished site stays a while, then it starts over. After a tap it waits its turn.
      timer = window.setTimeout(() => { setAuto(true); setDemo(d => auto && d < needs.length ? d + 1 : 0); },
        !auto ? 9000 : demo === 0 ? 700 : demo === needs.length ? 5200 : 1500);
    }, { threshold: 0.3 });
    seen.observe(el);
    return () => { seen.disconnect(); window.clearTimeout(timer); };
  }, [auto, demo, picked]);

  // A spark runs from the switch to the sample site, so it is clear what caused the new piece.
  useEffect(() => {
    const el = box.current;
    if (!auto || !demo || !el || !window.matchMedia("(min-width: 1101px)").matches) return;
    const from = el.querySelectorAll(".nb-need>i")[demo - 1]?.getBoundingClientRect();
    const to = el.querySelector(`[data-need=${needs[demo - 1].id}]`)?.getBoundingClientRect();
    const spark = el.querySelector(".nb-spark"), home = el.getBoundingClientRect();
    if (!from || !to || !spark) return;
    const at = (r: DOMRect) => [r.left + r.width / 2 - home.left, r.top + r.height / 2 - home.top];
    const [ax, ay] = at(from), [bx, by] = at(to);
    const run = spark.animate([
      { opacity: 1, transform: `translate(${ax}px,${ay}px) scale(.5)` },
      { opacity: 1, transform: `translate(${(ax + bx) / 2}px,${Math.min(ay, by) - 46}px) scale(1.25)`, offset: .5 },
      { opacity: 0, transform: `translate(${bx}px,${by}px) scale(2.6)` },
    ], { duration: 620, easing: "cubic-bezier(.5,0,.3,1)" });
    return () => run.cancel();
  }, [auto, demo]);

  function toggle(id: NeedId) {
    setAuto(false);
    setDemo(0);
    setPicked(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  }

  const playing = auto ? needs.slice(0, demo).map(n => n.id) : [];
  const shown = [...picked, ...playing.filter(id => !picked.includes(id))];
  const tier = rank[Math.max(0, ...needs.filter(n => picked.includes(n.id) && n.tier).map(n => rank.indexOf(n.tier!)))];
  const pkg = tiers[tier];
  const names = picked.map(id => t.items[id].title);

  return <div className="nb" ref={box}>
    <div className="nb-pick" role="group" aria-label={t.group}>
      <p className="nb-base"><Check size={17} strokeWidth={2.6} aria-hidden="true"/>{t.base}</p>
      <div className="nb-list">{needs.map(({ id }) => {
        const Icon = icons[id];
        return <button type="button" key={id} aria-pressed={picked.includes(id)} className={playing.includes(id) ? "nb-need is-demo" : "nb-need"} onClick={() => toggle(id)}>
          <Icon size={22} strokeWidth={1.8} aria-hidden="true"/>
          <span><b>{t.items[id].title}</b><small>{t.items[id].detail}</small></span>
          <i aria-hidden="true"/>
        </button>;
      })}</div>
    </div>
    <Scene lang={lang} on={shown}/>
    <span className="nb-spark" aria-hidden="true"/>
    <div className={picked.length ? "nb-price is-on" : "nb-price"}>
      <div aria-live="polite">{picked.length === 0 ? <p>{t.idle}</p> : <>
        <p className="nb-name">{pkg.name} <span>{pkg.time}</span></p>
        <p className="nb-sum">{t.from} <strong key={tier}>{pkg.price}</strong></p>
        {picked.includes("bot") && <p className="nb-extra">{t.extra}</p>}
      </>}</div>
      {picked.length > 0 && <a className="v2-primary" href="#project-brief" onClick={() => saveBriefDraft({ pkg: pkg.name, goal: t.goal, notes: `${t.brief}${lang === "fr" ? " " : ""}: ${names.join(lang === "fa" || lang === "ar" ? "، " : ", ")}` })}>{t.cta} <ArrowDownLeft size={18} aria-hidden="true"/></a>}
    </div>
  </div>;
}
