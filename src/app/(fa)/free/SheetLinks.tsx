"use client";

import { useEffect } from "react";

/** DMs link straight to one sheet (/free/#roadmap): its text is shown without another tap. On this page every sheet
 *  is an address, so moving from one open sheet to the next replaces it: "back" then leads to the list, not through all of them. */
export default function SheetLinks() {
  useEffect(() => {
    const open = () => {
      const details = window.location.hash.length > 1 ? document.getElementById(window.location.hash.slice(1))?.querySelector("details") : null;
      if (details) details.open = true;
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('.free a[href^="#"]');
      if (!link || !document.querySelector("#all .free-card:target") || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      window.location.replace(link.getAttribute("href")!);
    };
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", onClick);
    return () => { window.removeEventListener("hashchange", open); document.removeEventListener("click", onClick); };
  }, []);
  return null;
}
