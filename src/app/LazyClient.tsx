"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Decoration only: when its script does not arrive (weak connection), show nothing instead of failing the page.
const nothing = () => ({ default: () => null });
const PixelCursor = dynamic(() => import("./PixelCursor").catch(nothing), { ssr: false });
const DeskMotion = dynamic(() => import("./DeskMotion").catch(nothing), { ssr: false });
const StudioEffects = dynamic(() => import("./StudioEffects").catch(nothing), { ssr: false });

/**
 * A link like /en/#contact: the browser jumps (smoothly) while fonts, styles and lazy sections are still settling,
 * so the target can end up off by a few pixels or the jump can be cut short. Once the page is quiet, put the target
 * back at the top, unless the visitor has already scrolled on their own.
 */
export function HashLanding() {
  useEffect(() => {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* a broken link: no target */ }
    if (!id) return;
    let touched = false;
    const mark = () => { touched = true; };
    const opts = { passive: true, once: true } as const;
    window.addEventListener("wheel", mark, opts);
    window.addEventListener("touchstart", mark, opts);
    window.addEventListener("keydown", mark, opts);
    const fix = () => {
      const el = document.getElementById(id);
      if (touched || !el || location.hash.slice(1) !== id) return;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(el.getBoundingClientRect().top - margin) > 4) el.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const timers = [700, 1600, 3000].map(ms => window.setTimeout(() => {
      // Wait while a smooth jump is still running.
      const y = window.scrollY;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (window.scrollY === y) fix(); }));
    }, ms));
    return () => { timers.forEach(clearTimeout); window.removeEventListener("wheel", mark); window.removeEventListener("touchstart", mark); window.removeEventListener("keydown", mark); };
  }, []);
  return null;
}

/**
 * Marks the parts of the home page that are far from the screen, so their endless movements stop (polish.css).
 * Browsers skip drawing them there, but still work out every step, which keeps a weak phone busy all the time.
 */
export function RestAway() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const watch = new IntersectionObserver(entries => { for (const e of entries) e.target.toggleAttribute("data-away", !e.isIntersecting); }, { rootMargin: "40px 0px" });
    // The page is complete by now, but the parts below the opening can still be swapped in; look once more when it has settled.
    const look = () => document.querySelectorAll(".studio-home>:is(section,div,footer),.v2-hero,.fx-marquee,.ps-tabs,.ps-panel,.ps-window,.rp-toon,.nb-scene").forEach(el => watch.observe(el));
    look();
    const id = window.setTimeout(look, 2500);

    // Phones skip the layout of the parts below at first (polish.css). Once the page is quiet they are laid out one by one,
    // so that jumps inside the page land right; a jump before that lays out the rest at once.
    const later = [...document.querySelectorAll<HTMLElement>(".studio-home>section")];
    const lay = (el?: HTMLElement) => { if (el) el.style.contentVisibility = "visible"; };
    let turn = 0;
    const next = () => { lay(later.shift()); if (later.length) turn = window.setTimeout(next, 120); };
    const start = () => { turn = window.setTimeout(next, 1500); };
    const jump = (e: Event) => { if ((e.target as Element).closest?.("a[href*='#']")) later.splice(0).forEach(lay); };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    document.addEventListener("click", jump, true);
    return () => {
      window.clearTimeout(id); window.clearTimeout(turn); watch.disconnect();
      window.removeEventListener("load", start); document.removeEventListener("click", jump, true);
    };
  }, []);
  return null;
}

/** Turns true once the browser is idle and the media query matches, so decoration never delays the first paint. */
function useIdleMatch(query: string) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!window.matchMedia(query).matches) return;
    const start = () => setOk(true);
    if ("requestIdleCallback" in window) { const id = window.requestIdleCallback(start, { timeout: 3000 }); return () => window.cancelIdleCallback(id); }
    const id = setTimeout(start, 1500);
    return () => clearTimeout(id);
  }, [query]);
  return ok;
}

/** The mouse pixel trail: only for a fine pointer with hover, never on touch screens or with reduced motion. */
export function LazyPixelCursor() {
  return useIdleMatch("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)") ? <PixelCursor/> : null;
}

/** Rising cards and scenes that turn with the mouse: large screens only. */
export function LazyDeskMotion() {
  return useIdleMatch("(min-width: 1024px) and (prefers-reduced-motion: no-preference)") ? <DeskMotion/> : null;
}

/** Card light, tilt and click sounds: mouse only. */
export function LazyStudioEffects() {
  return useIdleMatch("(hover: hover) and (pointer: fine)") ? <StudioEffects/> : null;
}
