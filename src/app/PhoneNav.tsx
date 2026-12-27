"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, BriefcaseBusiness, House, MessageCircle, MonitorPlay, SquarePen, Tag, type LucideIcon } from "lucide-react";
import { localePath, type Locale } from "@/i18n/config";
import { site } from "@/lib/site";
import "./phone-nav.css";

type Item = { id: string; label: string; href: string; icon: LucideIcon; main?: boolean };

const words: Record<Locale, { nav: string; home: string; work: string; order: string; price: string; last: string }> = {
  fa: { nav: "منوی پایین", home: "خانه", work: "نمونه‌ها", order: "سفارش", price: "قیمت", last: "چیت‌شیت" },
  en: { nav: "Bottom menu", home: "Home", work: "Work", order: "Order", price: "Pricing", last: "Chat" },
  fr: { nav: "Menu du bas", home: "Accueil", work: "Projets", order: "Commander", price: "Tarifs", last: "Chat" },
  ar: { nav: "القائمة السفلية", home: "الرئيسية", work: "الأعمال", order: "اطلب", price: "الأسعار", last: "محادثة" },
};

/** Home page sections, in page order, and the tab each one lights up. */
const sectionTab: [string, string][] = [["main-content", "home"], ["work", "work"], ["projects", "work"], ["capabilities", ""], ["pricing", "price"], ["resume", ""], ["project-brief", "order"], ["faq", ""], ["contact", ""]];

/** Pages with their own steps, sign-in or tools keep the whole screen. */
const ownNavigation = /^\/(demo|account|admin)(\/|$)/;

/** The same five places at the bottom of every page on phones and tablets, so a visitor always knows where they are. */
export default function PhoneNav({ lang }: { lang: Locale }) {
  const pathname = usePathname() || "/";
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const home = localePath(lang, "/");
  const onHome = path === home;
  const [section, setSection] = useState("home");

  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = "home";
      for (const [id, tab] of sectionTab) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = tab;
      }
      setSection(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [onHome]);

  if (ownNavigation.test(path)) return null;

  const t = words[lang];
  const items: Item[] = [
    { id: "home", label: t.home, href: onHome ? "#top" : home, icon: House },
    { id: "work", label: t.work, href: `${onHome ? "" : home}#${lang === "fa" ? "work" : "projects"}`, icon: lang === "fa" ? MonitorPlay : BriefcaseBusiness },
    { id: "order", label: t.order, href: `${onHome ? "" : home}#project-brief`, icon: SquarePen, main: true },
    { id: "price", label: t.price, href: `${onHome ? "" : home}#pricing`, icon: Tag },
    lang === "fa" ? { id: "free", label: t.last, href: "/free/", icon: BookOpen } : { id: "chat", label: t.last, href: site.whatsapp, icon: MessageCircle },
  ];
  const active = onHome ? section : /^\/(free|code|challenges)\//.test(path) ? "free" : /^\/price\//.test(path) ? "price" : /^(\/\w\w)?\/(work|website)\//.test(path) ? "work" : "";

  const spot = items.findIndex(item => item.id === active);
  return <nav className="pn" aria-label={t.nav}><i className="pn-glide" aria-hidden="true" data-off={spot < 0 || items[spot].main ? "" : undefined} style={{ "--i": Math.max(spot, 0) } as React.CSSProperties}/>{items.map(({ id, label, href, icon: Icon, main }) => {
    const props = { className: `pn-item${main ? " pn-main" : ""}`, "aria-current": active === id ? (onHome ? "location" as const : "page" as const) : undefined };
    const inner = <><span className="pn-icon" aria-hidden="true"><Icon size={21} strokeWidth={1.9}/></span><span>{label}</span></>;
    // In-page jumps and WhatsApp are plain links; other pages open without a full reload.
    if (href.startsWith("#")) return <a key={id} href={href} {...props}>{inner}</a>;
    if (href.startsWith("http")) return <a key={id} href={href} target="_blank" rel="noopener noreferrer" {...props}>{inner}</a>;
    return <Link key={id} prefetch={false} href={href} {...props}>{inner}</Link>;
  })}</nav>;
}
