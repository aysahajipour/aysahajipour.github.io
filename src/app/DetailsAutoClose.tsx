"use client";

import { useEffect } from "react";

/** Closes header dropdowns (<details data-autoclose>) after a link is chosen, on Escape, or on a tap outside. */
export default function DetailsAutoClose() {
  useEffect(() => {
    const openMenus = () => Array.from(document.querySelectorAll<HTMLDetailsElement>("details[data-autoclose][open]"));
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      for (const menu of openMenus()) {
        const inside = target && menu.contains(target);
        if (!inside || target?.closest("a")) menu.open = false;
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      for (const menu of openMenus()) { menu.open = false; menu.querySelector("summary")?.focus(); }
    };
    // A menu opened before this script was ready would otherwise stay open while the page moves on.
    let from = window.scrollY;
    const closeAll = () => { for (const menu of openMenus()) menu.open = false; };
    const onScroll = () => { if (Math.abs(window.scrollY - from) > 120) { from = window.scrollY; closeAll(); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", closeAll);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("hashchange", closeAll); document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, []);
  return null;
}
