"use client";

import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { localeMeta, localePath, locales, type Locale } from "@/i18n/config";
import "./language-switcher.css";

export const LOCALE_STORAGE_KEY = "site-lang";

/** Links to the same page in every language. `path` is locale-neutral, e.g. "/work/vitmeet/"; without it, the page on screen. */
export default function LanguageSwitcher({ lang, path: given, label, variant = "menu" }: { lang: Locale; path?: string; label: string; variant?: "menu" | "inline" }) {
  const here = usePathname() || "/";
  const path = given ?? (here.replace(/^\/(en|fr|ar)(?=\/|$)/, "") || "/");
  /** The choice is kept for the next visit, and what is open on the page (a sample, a view of the panel) stays open. */
  const choose = (l: Locale, link: HTMLAnchorElement) => {
    try { window.localStorage.setItem(LOCALE_STORAGE_KEY, l); } catch {}
    link.href = localePath(l, path) + window.location.search + window.location.hash;
  };
  const links = locales.map(l => <a key={l} href={localePath(l, path)} hrefLang={localeMeta[l].bcp47} lang={l} dir={localeMeta[l].dir} aria-current={l === lang ? "true" : undefined} onClick={e => choose(l, e.currentTarget)}>
    <span className="lang-code" aria-hidden="true">{localeMeta[l].short}</span><span>{localeMeta[l].label}</span>
  </a>);
  if (variant === "inline") return <nav className="lang-inline" aria-label={label}>{links}</nav>;
  return <details className="lang-switch" data-autoclose="">
    <summary aria-label={`${localeMeta[lang].short} — ${label}`} title={label}><Globe size={17} strokeWidth={1.8} aria-hidden="true"/><span>{localeMeta[lang].short}</span></summary>
    <nav className="lang-menu" aria-label={label}>{links}</nav>
  </details>;
}
