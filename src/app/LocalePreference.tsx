"use client";

import { useEffect, useState } from "react";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { LOCALE_STORAGE_KEY } from "./LanguageSwitcher";

const HINT_KEY = "aysa:en-hint-closed";
const SENT_KEY = "aysa:lang-sent";

/** The page on screen in another language, with what is open on it. */
const here = (lang: Locale) => localePath(lang, window.location.pathname) + window.location.search;

/** Only a fresh arrival is sent on: "back", links from inside the site and links to a section mean this page. */
function freshArrival() {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (nav?.type === "back_forward" || window.location.hash || window.sessionStorage.getItem(SENT_KEY)) return false;
  return !document.referrer.startsWith(window.location.origin + "/");
}

/** On the Persian pages, return visitors who picked another language to the same page in it, once per visit. Crawlers have no saved choice.
 *  First-time visitors whose browser is not set to Persian get a small, dismissible link to the English site
 *  (a hint, never a redirect, so search engines still see the Persian page). */
export default function LocalePreference() {
  const [hint, setHint] = useState(false);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && isLocale(saved) && saved !== "fa") {
        if (freshArrival()) { window.sessionStorage.setItem(SENT_KEY, "1"); window.location.replace(here(saved)); }
        return;
      }
      if (saved || window.localStorage.getItem(HINT_KEY)) return;
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
      // Many visitors in Iran run an English browser, so the time zone counts as a Persian signal too.
      if (langs.some(l => /^fa\b/i.test(l)) || Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Tehran") return;
      // Shown once the visitor starts reading, so it never covers the first screen.
      const onScroll = () => { if (window.scrollY > 600) { setHint(true); window.removeEventListener("scroll", onScroll); } };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    } catch {}
  }, []);
  // It is only a hint: it leaves by itself, so it never stays on top of what is being read.
  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => setHint(false), 12000);
    return () => window.clearTimeout(timer);
  }, [hint]);
  if (!hint) return null;
  const close = () => { setHint(false); try { window.localStorage.setItem(HINT_KEY, "1"); } catch {} };
  return <div className="ct-lang-hint" dir="ltr" lang="en" role="region" aria-label="Language">
    <span><b>{"// "}</b>This site is also in English.</span>
    <a href={here("en")} onClick={() => { try { window.localStorage.setItem(LOCALE_STORAGE_KEY, "en"); } catch {} }}>View in English →</a>
    <button type="button" onClick={close} aria-label="Close">×</button>
  </div>;
}
