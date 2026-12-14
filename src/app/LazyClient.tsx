"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n";

const PixelLab = dynamic(() => import("./PixelLab"), { ssr: false });
const PixelCursor = dynamic(() => import("./PixelCursor"), { ssr: false });

/** The pixel playground (400 cells + its script) loads only when the visitor scrolls near it. */
export function LazyPixelLab({ t, demoHref }: { t: Dictionary["pixelLab"]; demoHref: string }) {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setShow(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: "800px 0px" });
    io.observe(el);
    // An in-page jump to #pixel-lab should land on the real section.
    if (location.hash === "#pixel-lab") setShow(true);
    return () => io.disconnect();
  }, []);
  if (show) return <PixelLab t={t} demoHref={demoHref}/>;
  return <section ref={ref} className="pixel-lab pixel-lab-placeholder" id="pixel-lab" aria-label={t.label}/>;
}

/** The mouse pixel trail: only for a fine pointer with hover, and never on touch screens. */
export function LazyPixelCursor() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(pointer: coarse)").matches;
    if (!fine || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => setOk(true);
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (idle) idle(start); else window.setTimeout(start, 1500);
  }, []);
  return ok ? <PixelCursor/> : null;
}
