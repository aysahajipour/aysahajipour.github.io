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
    <div className={`nb-search ${has("google")}`}><p><Search size={15}/><span className="nb-type">{s.search}</span></p><div><b>{s.brand}</b><small>{s.result}</small></div></div>
    <div className="nb-site">
      <div className="nb-top"><i/><i/><i/></div>
      <div className="nb-head"><b><Sparkles size={14}/>{s.brand}</b><span className={`nb-lang ${has("lang")}`}><i>{s.langs[0]}</i><i>{s.langs[1]}</i></span><em/><em/></div>
      <div className={`nb-hero ${has("lang")}`}>
        <strong><span>{s.hello}</span><span lang={s.langs[1].toLowerCase()}>{s.helloOther}</span></strong>
        <u/><u/>
        <button type="button" tabIndex={-1}><span>{s.button}</span><span>{s.buttonOther}</span></button>
      </div>
      <div className={`nb-goods ${has("shop")}`}>{[0, 1, 2].map(i => <div key={i}><svg viewBox="0 0 60 46">{i === 0 ? <path d="M22 44V20l4-5V6h8v9l4 5v24z"/> : i === 1 ? <path d="M14 44V22h32v22zM17 22v-7h26v7z"/> : <path d="M20 44V16h20v28zM25 16V6h10v10z"/>}</svg><u/><span className="nb-buy">{s.buy}</span></div>)}</div>
    </div>
    <div className={`nb-paid ${has("shop")}`}><i><Check size={16} strokeWidth={3}/></i>{s.paid}</div>
    <div className={`nb-panel ${has("panel")}`}><b><PencilLine size={14}/>{s.panel}</b><span><i/><i/><i/><i/><i/></span><small><Check size={12} strokeWidth={3}/>{s.edit}</small></div>
    <div className={`nb-chat ${has("ai")}`}><p>{s.ask}</p><p><Bot size={14}/><span>{s.answer}</span></p></div>
    <div className={`nb-note ${has("bot")}`}><i><Bell size={16}/></i><span><b>{s.bot}</b><small>{s.report}</small></span></div>
  </div>;
}

/**
 * «چه کاری برایت انجام می‌دهم»: the visitor switches on what the business needs, the sample site gets that piece at once,
 * and the smallest fitting package shows its starting price. The choice goes along to the order form.
 * Until the first tap the scene shows the needs one after another, only while it is on screen.
 */
export default function NeedsBuilder({ lang, tiers }: { lang: Locale; tiers: Record<PackageId, TierText> }) {
  const t = needsCopy[lang];
  const box = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<NeedId[]>([]);
  const [touched, setTouched] = useState(false);
  const [demo, setDemo] = useState(-1);

  useEffect(() => {
    const el = box.current;
    if (touched || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setDemo(d => (d + 1) % needs.length), 2600);
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => { seen.disconnect(); window.clearInterval(timer); };
  }, [touched]);

  function toggle(id: NeedId) {
    setTouched(true);
    setPicked(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  }

  const shown = touched ? picked : demo < 0 ? [] : [needs[demo].id];
  const tier = rank[Math.max(0, ...needs.filter(n => picked.includes(n.id) && n.tier).map(n => rank.indexOf(n.tier!)))];
  const pkg = tiers[tier];
  const names = picked.map(id => t.items[id].title);

  return <div className="nb" ref={box}>
    <div className="nb-pick" role="group" aria-label={t.group}>
      <p className="nb-base"><Check size={17} strokeWidth={2.6} aria-hidden="true"/>{t.base}</p>
      <div className="nb-list">{needs.map(({ id }) => {
        const Icon = icons[id];
        return <button type="button" key={id} aria-pressed={picked.includes(id)} className={!touched && shown[0] === id ? "nb-need is-demo" : "nb-need"} onClick={() => toggle(id)}>
          <Icon size={22} strokeWidth={1.8} aria-hidden="true"/>
          <span><b>{t.items[id].title}</b><small>{t.items[id].detail}</small></span>
          <i aria-hidden="true"/>
        </button>;
      })}</div>
    </div>
    <Scene lang={lang} on={shown}/>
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
