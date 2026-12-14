"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/i18n";

const PixelLab = dynamic(() => import("./PixelLab"), { ssr: false });
const PixelCursor = dynamic(() => import("./PixelCursor"), { ssr: false });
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

/** The pixel playground (400 cells + its script) loads only when the visitor scrolls near it. */
export function LazyPixelLab({ t, demoHref, kicker }: { t: Dictionary["pixelLab"]; demoHref: string; kicker: string }) {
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
  if (show) return <PixelLab t={t} demoHref={demoHref} kicker={kicker}/>;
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

const cvSections = ".studio-home>:is(.v2-work,.v2-packages,.project-brief,.v2-faq,.intro-story,.v2-approach,.v2-about,.v2-testimonials,.resume,.capabilities,.v2-contact,.pixel-lab,.v2-footer)";
/**
 * The home sections use content-visibility:auto to skip work at load. Once a section has come near the
 * viewport it is marked .cv-shown and stays rendered, so in-page jumps, full-page screenshots and
 * find-in-page behave as on a normal page.
 */
export function ReleaseContentVisibility() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(cvSections);
    if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("cv-shown")); return; }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("cv-shown"); io.unobserve(e.target); }
    }, { rootMargin: "100% 0px" });
    els.forEach(el => io.observe(el));
    const show = () => els.forEach(el => el.classList.add("cv-shown"));
    window.addEventListener("beforeprint", show);
    return () => { io.disconnect(); window.removeEventListener("beforeprint", show); };
  }, []);
  return null;
}
