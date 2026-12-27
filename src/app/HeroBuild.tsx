"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CalendarCheck, Check, Clock, Lock, ShoppingBag, Star, Utensils } from "lucide-react";
import type { Locale } from "@/i18n/config";
import "./hero-build.css";

type Words = { tab: string; brand: string; title: string; items: [string, string][]; action: string; done: string };
const words: Record<Locale, { aria: string; pick: string; scenes: [Words, Words, Words] }> = {
  fa: { aria: "چند خط کد که یک سایت می‌سازند", pick: "نوع سایت", scenes: [
    { tab: "رستوران", brand: "ترنج", title: "امشب مهمان ما باش", items: [["چلوکباب", "۴۸۰"], ["قورمه‌سبزی", "۳۹۰"], ["دوغ محلی", "۶۰"]], action: "رزرو میز", done: "میز ۴ نفره رزرو شد" },
    { tab: "کلینیک", brand: "کلینیک سوسن", title: "نوبتت را آنلاین بگیر", items: [["پوست و مو", "شنبه"], ["دندان", "یکشنبه"], ["قلب", "دوشنبه"]], action: "گرفتن نوبت", done: "نوبت ساعت ۱۷ ثبت شد" },
    { tab: "فروشگاه", brand: "آبسنگ", title: "پوستت را نرم کن", items: [["سرم", "۴۲۰"], ["کرم", "۳۶۰"], ["عطر", "۷۹۰"]], action: "خرید آنلاین", done: "سفارش تازه رسید" },
  ] },
  en: { aria: "A few lines of code that build a website", pick: "Kind of site", scenes: [
    { tab: "Restaurant", brand: "Toranj", title: "Dinner is on us tonight", items: [["Kebab", "$18"], ["Stew", "$15"], ["Drinks", "$4"]], action: "Book a table", done: "Table for 4 booked" },
    { tab: "Clinic", brand: "Susan Clinic", title: "Book your visit online", items: [["Skin", "Mon"], ["Dental", "Tue"], ["Heart", "Wed"]], action: "Get a slot", done: "Visit set for 5 pm" },
    { tab: "Shop", brand: "Absang", title: "Softer skin, naturally", items: [["Serum", "$24"], ["Cream", "$19"], ["Scent", "$42"]], action: "Buy online", done: "New order received" },
  ] },
  fr: { aria: "Quelques lignes de code qui construisent un site", pick: "Type de site", scenes: [
    { tab: "Restaurant", brand: "Toranj", title: "Ce soir, à table", items: [["Grillades", "18 €"], ["Mijoté", "15 €"], ["Boissons", "4 €"]], action: "Réserver", done: "Table de 4 réservée" },
    { tab: "Clinique", brand: "Clinique Susan", title: "Votre rendez-vous en ligne", items: [["Peau", "Lun"], ["Dents", "Mar"], ["Cœur", "Mer"]], action: "Prendre RDV", done: "RDV fixé à 17 h" },
    { tab: "Boutique", brand: "Absang", title: "Une peau plus douce", items: [["Sérum", "24 €"], ["Crème", "19 €"], ["Parfum", "42 €"]], action: "Acheter", done: "Nouvelle commande" },
  ] },
  ar: { aria: "أسطر من الشيفرة تبني موقعًا", pick: "نوع الموقع", scenes: [
    { tab: "مطعم", brand: "ترنج", title: "كن ضيفنا الليلة", items: [["كباب", "$18"], ["يخنة", "$15"], ["مشروبات", "$4"]], action: "احجز طاولة", done: "حُجزت طاولة لأربعة" },
    { tab: "عيادة", brand: "عيادة سوسن", title: "احجز موعدك عبر الإنترنت", items: [["جلدية", "السبت"], ["أسنان", "الأحد"], ["قلب", "الاثنين"]], action: "احجز موعدًا", done: "موعدك الساعة 5 مساءً" },
    { tab: "متجر", brand: "آبسنك", title: "بشرة أنعم", items: [["سيروم", "$24"], ["كريم", "$19"], ["عطر", "$42"]], action: "اشترِ الآن", done: "وصل طلب جديد" },
  ] },
};
/** What the code says, and the colours of the sample it builds. */
const scenes = [
  { file: "cafe.tsx", url: "toranj", photo: "restaurant", part: "Menu", tool: "Booking", bg: "#2a0f0c", ink: "#fff3e2", accent: "#ffb648", on: "#2a0f0c", Icon: Utensils },
  { file: "clinic.tsx", url: "susan-clinic", photo: "clinic", part: "Doctors", tool: "Calendar", bg: "#f3f8f6", ink: "#12312c", accent: "#1f8f84", on: "#ffffff", Icon: CalendarCheck },
  { file: "shop.tsx", url: "absang", photo: "beauty", part: "Products", tool: "Checkout", bg: "#fbf1ea", ink: "#3a211b", accent: "#d9654b", on: "#ffffff", Icon: ShoppingBag },
];
const LENGTH = 9000;

/**
 * The opening scene: five lines of code, and each line puts one part of a real-looking site in place.
 * All motion is CSS that starts again when the scene is keyed anew, so the first scene plays before any script loads,
 * and with reduced motion the finished site simply stands there.
 */
export default function HeroBuild({ lang }: { lang: Locale }) {
  const t = words[lang];
  const [at, setAt] = useState(0);
  const [round, setRound] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // The next kind of site follows by itself, only while the scene is in sight and the visitor has not picked one.
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !box.current) return;
    let timer = 0;
    const seen = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(() => { setAt(i => (i + 1) % scenes.length); setRound(r => r + 1); }, LENGTH);
    }, { threshold: .25 });
    seen.observe(box.current);
    return () => { window.clearTimeout(timer); seen.disconnect(); };
  }, [held, round]);

  const s = scenes[at], w = t.scenes[at];
  const pick = (i: number) => { setHeld(true); setAt(i); setRound(r => r + 1); };

  return <div className="hb" ref={box} role="group" aria-label={t.aria}>
    <div className="hb-editor" dir="ltr">
      <div className="hb-tabs" role="group" aria-label={t.pick}>
        {scenes.map((x, i) => <button key={x.file} type="button" aria-pressed={i === at} aria-label={t.scenes[i].tab} onClick={() => pick(i)}>{x.file}</button>)}
      </div>
      <div className="hb-code" key={round} aria-hidden="true">
        <p><span><i className="sx-tag">&lt;Site</i> <i className="sx-attr">name</i>=<i className="sx-str">&quot;{s.url}&quot;</i><i className="sx-tag">&gt;</i></span></p>
        <p><span>{"  "}<i className="sx-tag">&lt;Photo</i> <i className="sx-attr">src</i>=<i className="sx-str">&quot;{s.photo}.webp&quot;</i> <i className="sx-tag">/&gt;</i></span></p>
        <p><span>{"  "}<i className="sx-tag">&lt;{s.part}</i> <i className="sx-attr">items</i>=<i className="sx-num">{"{3}"}</i> <i className="sx-tag">/&gt;</i></span></p>
        <p><span>{"  "}<i className="sx-tag">&lt;{s.tool}</i> <i className="sx-key">online</i> <i className="sx-tag">/&gt;</i></span></p>
        <p><span><i className="sx-tag">&lt;/Site&gt;</i></span></p>
        <p className="hb-run"><b>$</b> limestack deploy</p>
        <p className="hb-ok"><Check size={14}/> {s.url}.ir is live</p>
      </div>
    </div>
    <div className="hb-site" key={`s${round}`} aria-hidden="true" style={{ "--s-bg": s.bg, "--s-ink": s.ink, "--s-accent": s.accent, "--s-on": s.on } as CSSProperties}>
      <div className="hb-bar" dir="ltr"><Lock size={11}/>{s.url}.ir</div>
      <div className="hb-page">
        <div className="hb-head"><b><s.Icon size={15}/>{w.brand}</b><span/><span/></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="hb-photo"><img src={`/demos/cartoon/${s.photo}-hero-800.webp`} alt="" width={800} height={600} decoding="async"/><strong>{w.title}</strong></div>
        <ul>{w.items.map(([name, value]) => <li key={name}>{at === 1 ? <Clock size={13}/> : <Star size={13}/>}<b>{name}</b><small>{value}</small></li>)}</ul>
        <div className="hb-action">{w.action}</div>
      </div>
      <div className="hb-toast"><Check size={14}/>{w.done}</div>
    </div>
  </div>;
}
