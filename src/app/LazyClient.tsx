"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Decoration only: when its script does not arrive (weak connection), show nothing instead of failing the page.
const nothing = () => ({ default: () => null });
const PixelCursor = dynamic(() => import("./PixelCursor").catch(nothing), { ssr: false });
const HeroVoxelLogo = dynamic(() => import("./HeroVoxelLogo").catch(nothing), { ssr: false });
const StudioEffects = dynamic(() => import("./StudioEffects").catch(nothing), { ssr: false });

/**
 * A link like /en/#contact: the browser jumps (smoothly) while fonts, styles and lazy sections are still settling,
 * so the target can end up off by a few pixels or the jump can be cut short. Once the page is quiet, put the target
 * back at the top, unless the visitor has already scrolled on their own.
 */
export function HashLanding() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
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

/** The 3D brand mark in the hero; its script is not downloaded on small screens, where it is hidden. */
export function LazyVoxelLogo() {
  return useIdleMatch("(min-width: 1024px)") ? <HeroVoxelLogo/> : null;
}

/** The mouse pixel trail: only for a fine pointer with hover, never on touch screens or with reduced motion. */
export function LazyPixelCursor() {
  return useIdleMatch("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)") ? <PixelCursor/> : null;
}

/** Card light, tilt and click sounds: mouse only. */
export function LazyStudioEffects() {
  return useIdleMatch("(hover: hover) and (pointer: fine)") ? <StudioEffects/> : null;
}
