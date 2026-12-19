"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import "./theme-toggle.css";

export const THEME_STORAGE_KEY = "site-theme";

const labels = {
  fa: { light: "حالت روز", dark: "حالت شب" },
  en: { light: "Light mode", dark: "Dark mode" },
  fr: { light: "Mode clair", dark: "Mode sombre" },
  ar: { light: "الوضع النهاري", dark: "الوضع الليلي" },
} as const;

/** Day / night switch. The choice is applied before first paint by the inline script in RootShell. */
export default function ThemeToggle({ lang }: { lang: keyof typeof labels }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => { setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark"); }, []);
  const next = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    const root = document.documentElement;
    if (next === "light") root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
    setTheme(next);
  };
  const label = labels[lang]?.[next] ?? labels.en[next];
  return <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
    {theme === "dark" ? <Sun size={17} aria-hidden="true"/> : <Moon size={17} aria-hidden="true"/>}
  </button>;
}
