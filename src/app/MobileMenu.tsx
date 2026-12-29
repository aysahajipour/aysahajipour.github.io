"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpLeft, BookOpen, BriefcaseBusiness, CircleHelp, Cpu, FileText, LayoutGrid, Mail, Menu, MessageCircle, MonitorPlay, Route, Tag, UserRound, Wrench, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { useBackClose } from "./useBackClose";
import Brand from "./Brand";
import LanguageSwitcher from "./LanguageSwitcher";
import "./mobile-menu.css";

const icons = { projects: BriefcaseBusiness, demos: MonitorPlay, services: Wrench, capabilities: Cpu, resume: FileText, approach: Route, about: UserRound, contact: Mail, chat: MessageCircle, grid: LayoutGrid, price: Tag, faq: CircleHelp, guide: BookOpen };
export type MenuIcon = keyof typeof icons;
export type MenuGroup = { title: string; items: { href: string; label: string; icon: MenuIcon }[] };

type Labels = { home: string; open: string; close: string; nav: string; ready: string; start: string; account: string; chooseLanguage: string };

/** Slide-in menu for screens where the header links don't fit. Rendered in a portal so it sits above everything. */
export default function MobileMenu({ lang, groups, labels, orderHref, accountHref }: { lang: Locale; groups: MenuGroup[]; labels: Labels; orderHref: string; accountHref?: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  const unlock = () => { document.documentElement.classList.remove("mm-locked"); };
  const close = useCallback((returnFocus = true) => {
    unlock();
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("mm-locked");
    const t = window.setTimeout(() => closeBtn.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const onResize = () => { if (window.matchMedia("(min-width: 1400px)").matches) close(false); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { window.clearTimeout(t); document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); unlock(); };
  }, [open, close]);

  const leave = useBackClose(open, close);
  const router = useRouter();

  // Unlock scrolling before the browser follows an in-page link, so the jump works.
  // A link to another page takes the place of the menu's own history entry; without that, closing the menu went "back" and cancelled the link.
  const onLink = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const to = new URL(e.currentTarget.href), here = window.location;
    if (to.origin !== here.origin || to.pathname !== here.pathname) {
      e.preventDefault();
      leave();
      if (to.origin === here.origin) router.replace(to.pathname + to.search + to.hash);
      else here.replace(to.href);
    }
    close(false);
  };

  let n = 0;
  const layer = <div className={`mm-layer${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
    <div className="mm-backdrop" onClick={() => close()} />
    <div ref={panel} className="mm-panel" role="dialog" aria-modal="true" aria-label={labels.nav} id="mobile-menu-panel">
      <div className="mm-head">
        <Brand lang={lang} label={labels.home} onClick={onLink}/>
        <button ref={closeBtn} type="button" className="mm-close" onClick={() => close()} aria-label={labels.close}><X size={22} aria-hidden="true" /></button>
      </div>
      <nav className="mm-body" aria-label={labels.nav}>
        {groups.map(g => <section key={g.title} className="mm-group">
          <h2>{g.title}</h2>
          <ul>{g.items.map(item => {
            const Icon = icons[item.icon];
            const i = n++;
            return <li key={item.href} style={{ "--i": i } as React.CSSProperties}>
              <a href={item.href} onClick={onLink}>
                <span className="mm-icon" aria-hidden="true"><Icon size={19} strokeWidth={1.8} /></span>
                <span className="mm-label">{item.label}</span>
              </a>
            </li>;
          })}</ul>
        </section>)}
        <div className="mm-lang"><LanguageSwitcher lang={lang} label={labels.chooseLanguage} variant="inline" /></div>
      </nav>
      <div className="mm-foot">
        <p>{labels.ready}</p>
        <Link prefetch={false} href={orderHref} className="mm-order" onClick={onLink}>{labels.start} <ArrowUpLeft size={18} aria-hidden="true" /></Link>
        {accountHref && <Link prefetch={false} href={accountHref} className="mm-account" onClick={onLink}><UserRound size={18} aria-hidden="true" /> {labels.account}</Link>}
      </div>
    </div>
  </div>;

  return <div className="v2-mobile-nav">
    <button ref={trigger} type="button" className="mm-trigger" aria-label={labels.open} aria-expanded={open} aria-controls="mobile-menu-panel" onClick={() => setOpen(true)}><Menu size={22} aria-hidden="true" /></button>
    {mounted && createPortal(layer, document.body)}
  </div>;
}
