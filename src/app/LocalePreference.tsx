"use client";

import { useEffect } from "react";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { LOCALE_STORAGE_KEY } from "./LanguageSwitcher";

/** On the Persian home page, return visitors who picked another language to it. Crawlers have no saved choice. */
export default function LocalePreference({ lang, path }: { lang: Locale; path: string }) {
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && isLocale(saved) && saved !== lang) window.location.replace(localePath(saved, path) + window.location.hash);
    } catch {}
  }, [lang, path]);
  return null;
}
