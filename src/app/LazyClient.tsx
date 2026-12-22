"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/i18n";

const PixelCursor = dynamic(() => import("./PixelCursor"), { ssr: false });
const HeroVoxelLogo = dynamic(() => import("./HeroVoxelLogo"), { ssr: false });
const StudioEffects = dynamic(() => import("./StudioEffects"), { ssr: false });
type ShowcaseProps = { t: Dictionary["showcase"]; lang: Locale; initialIndex?: number };
type ServicesProps = { t: Dictionary["services"]; kicker: string; lang: Locale; initialIndex?: number };

/**
 * Keeps the server-rendered HTML (children) until the block is near the viewport or the visitor
 * touches it, then swaps in the interactive version once its script has loaded, so nothing flashes.
 * The text stays in the HTML for search engines, and the scripts (motion for the concept stage)
 * load off the critical path. A tab clicked before the swap is remembered through its data-index,
 * and keyboard focus is put back on the same element afterwards.
 */
function useDeferred<P>(load: () => Promise<{ default: ComponentType<P> }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [Comp, setComp] = useState<ComponentType<P> | null>(null);
  const [picked, setPicked] = useState<number | undefined>();
  const started = useRef(false);
  const focusId = useRef<string | null>(null);
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    load().then(m => setComp(() => m.default)).catch(() => { started.current = false; });
  }, [load]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { start(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [start]);
  useEffect(() => {
    if (Comp && focusId.current) document.getElementById(focusId.current)?.focus();
  }, [Comp]);
  const wake = (event: { target: EventTarget | null; type: string }) => {
    const el = event.target as HTMLElement | null;
    const btn = el?.closest?.("[data-index]") as HTMLElement | null;
    if (btn && event.type === "click") setPicked(Number(btn.dataset.index));
    if (event.type === "focus" && el?.id) focusId.current = el.id;
    start();
  };
  const handlers = Comp ? {} : { onClickCapture: wake, onFocusCapture: wake, onPointerEnter: wake, onTouchStartCapture: wake };
  return { ref, Comp, picked, handlers };
}

const loadShowcase = () => import("./HomeShowcase");
const loadServices = () => import("./ServicesShowcase");

export function LazyHomeShowcase({ t, lang, children }: { t: Dictionary["showcase"]; lang: Locale; children: ReactNode }) {
  const { ref, Comp, picked, handlers } = useDeferred<ShowcaseProps>(loadShowcase);
  return <div ref={ref} {...handlers}>{Comp ? <Comp t={t} lang={lang} initialIndex={picked ?? 2}/> : children}</div>;
}

export function LazyServicesShowcase({ t, kicker, lang, children }: { t: Dictionary["services"]; kicker: string; lang: Locale; children: ReactNode }) {
  const { ref, Comp, picked, handlers } = useDeferred<ServicesProps>(loadServices);
  return <div ref={ref} {...handlers}>{Comp ? <Comp t={t} kicker={kicker} lang={lang} initialIndex={picked ?? 0}/> : children}</div>;
}

/**
 * The pixel playground (400 cells + its script) loads only when the visitor scrolls near it. The placeholder stays
 * until the module has arrived, so the page never collapses in between (that would cut short a jump to #contact).
 */
type PixelLabProps = { t: Dictionary["pixelLab"]; demoHref: string; kicker: string };
export function LazyPixelLab({ t, demoHref, kicker }: PixelLabProps) {
  const ref = useRef<HTMLElement>(null);
  const [Lab, setLab] = useState<ComponentType<PixelLabProps> | null>(null);
  useEffect(() => {
    const el = ref.current;
    let done = false;
    const load = () => { if (done) return; done = true; import("./PixelLab").then(m => setLab(() => m.default)).catch(() => { done = false; }); };
    if (!el || !("IntersectionObserver" in window) || location.hash === "#pixel-lab") { load(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); io.disconnect(); } }, { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (Lab) return <Lab t={t} demoHref={demoHref} kicker={kicker}/>;
  return <section ref={ref} className="pixel-lab pixel-lab-placeholder" id="pixel-lab" aria-label={t.label}/>;
}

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

/** Card light, tilt and click sounds: mouse only. */
export function LazyStudioEffects() {
  return useIdleMatch("(hover: hover) and (pointer: fine)") ? <StudioEffects/> : null;
}
