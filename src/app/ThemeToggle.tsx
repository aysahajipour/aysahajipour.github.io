"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_BAR } from "./theme";
import "./theme-toggle.css";

const THEME_STORAGE_KEY = "site-theme";

const labels = {
  fa: { light: "حالت روز", dark: "حالت شب" },
  en: { light: "Light mode", dark: "Dark mode" },
  fr: { light: "Mode clair", dark: "Mode sombre" },
  ar: { light: "الوضع النهاري", dark: "الوضع الليلي" },
} as const;

const systemTheme = () => (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
const shownTheme = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
/** The browser bar follows the theme on screen, also when it differs from the phone's own setting. */
const paintBrowserBar = (theme: "light" | "dark") =>
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", THEME_BAR[theme]));

/**
 * Day / night switch. Without a choice the site follows the phone or computer, live (inline script in RootShell).
 * A choice is remembered only while it differs from the device; switching back to the device's theme follows it again.
 */
export default function ThemeToggle({ lang }: { lang: keyof typeof labels }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const read = () => { const now = shownTheme(); setTheme(now); paintBrowserBar(now); };
    read();
    // The inline script listens first, so the page has already changed when this runs.
    const system = window.matchMedia("(prefers-color-scheme: light)");
    system.addEventListener?.("change", read);
    return () => system.removeEventListener?.("change", read);
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    const root = document.documentElement;
    if (next === "light") root.dataset.theme = "light"; else delete root.dataset.theme;
    try { if (next === systemTheme()) localStorage.removeItem(THEME_STORAGE_KEY); else localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
    paintBrowserBar(next);
    setTheme(next);
  };
  const label = labels[lang]?.[next] ?? labels.en[next];
  return <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
    {theme === "dark" ? <Sun size={17} aria-hidden="true"/> : <Moon size={17} aria-hidden="true"/>}
  </button>;
}
