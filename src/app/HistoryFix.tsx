"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const trim = (path: string) => path.replace(/\/+$/, "");

/**
 * Plain in-page links (/#pricing) add history entries the Next router knows nothing about, and it ignores "back" to them.
 * After a jump inside a page and then a link to another page, "back" changed the address but left the old page on screen.
 * When the address and the page no longer match, load the page the address names.
 */
export default function HistoryFix() {
  const pathname = usePathname() || "/";
  const shown = useRef(pathname);
  useEffect(() => { shown.current = pathname; }, [pathname]);
  useEffect(() => {
    const onPop = (event: PopStateEvent) => { if (!event.state && trim(window.location.pathname) !== trim(shown.current)) window.location.reload(); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  return null;
}
