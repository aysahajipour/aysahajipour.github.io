"use client";

import { Globe } from "lucide-react";
import { localeMeta, localePath, locales, type Locale } from "@/i18n/config";
import "./language-switcher.css";

export const LOCALE_STORAGE_KEY = "site-lang";

/** Links to the same page in every language. `path` is locale-neutral, e.g. "/" or "/work/vitmeet/". */
export default function LanguageSwitcher({ lang, path, label, variant = "menu" }: { lang: Locale; path: string; label: string; variant?: "menu" | "inline" }) {
  const remember = (l: Locale) => { try { window.localStorage.setItem(LOCALE_STORAGE_KEY, l); } catch {} };
  const links = locales.map(l => <a key={l} href={localePath(l, path)} hrefLang={localeMeta[l].bcp47} lang={l} dir={localeMeta[l].dir} aria-current={l === lang ? "true" : undefined} onClick={() => remember(l)}>
    <span className="lang-code" aria-hidden="true">{localeMeta[l].short}</span><span>{localeMeta[l].label}</span>
  </a>);
  if (variant === "inline") return <nav className="lang-inline" aria-label={label}>{links}</nav>;
  return <details className="lang-switch" data-autoclose="">
    <summary aria-label={`${localeMeta[lang].short} — ${label}`} title={label}><Globe size={17} strokeWidth={1.8} aria-hidden="true"/><span>{localeMeta[lang].short}</span></summary>
    <nav className="lang-menu" aria-label={label}>{links}</nav>
  </details>;
}
