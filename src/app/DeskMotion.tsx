"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Things that come up from below, one after another. The rest of a page's cards are found by shape (see `rows`). */
const HOME = ".v2-package,.ps-tabs button,.ps-stage,.ps-site,.ps-foot,.nb-need,.nb-scene,.nb-price,.v2-mini-brief,.brief-simple-form,.v2-faq-list details,.v2-contact-info a";
const OTHER = ".free-tile,.free-card,.calc-step,.calc-result,.site-cards>*,.site-needs>*,.site-list>*,.site-prepare>*,.site-faq details,.site-table,.site-hero img,.code-file,.work-stack li";
const HEADS = "main h2,.studio-home h2";
/** Up, a little past the place, and back: the way a card lands on a phone. */
const LAND = "linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)";
const EASE = "cubic-bezier(.16,1,.3,1)";

/**
 * Movement for large screens, on every public page: cards rise from below in turn, headings come out of the line they
 * stand on, and the opening scene and the needs scene turn in space with the mouse. Phones have their own (scroll-motion.css).
 * Only what is still below the screen is held back, so the page is complete without this script.
 */
export default function DeskMotion() {
  const path = usePathname();
  useEffect(() => {
    if (!("IntersectionObserver" in window) || /^\/(account|admin)\//.test(path)) return;
    const waiting = new Map<Element, (order: number) => void>();
    const known = new WeakSet<Element>();
    const eye = new IntersectionObserver(entries => {
      // Things that arrive together follow each other from the reading side, row by row.
      const now = entries.filter(e => e.isIntersecting || e.boundingClientRect.bottom < 0)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || (document.documentElement.dir === "rtl" ? -1 : 1) * (a.boundingClientRect.left - b.boundingClientRect.left));
      let order = 0;
      for (const e of now) {
        eye.unobserve(e.target);
        e.target.removeAttribute("data-dm");
        if (e.isIntersecting) waiting.get(e.target)?.(order++);
        waiting.delete(e.target);
      }
    }, { rootMargin: "0px 0px -7% 0px" });

    const hold = (el: Element, play: (order: number) => void) => {
      if (known.has(el)) return;
      known.add(el);
      const box = el.getBoundingClientRect();
      if (!box.height || box.top < innerHeight) return;
      el.setAttribute("data-dm", "");
      waiting.set(el, play);
      eye.observe(el);
    };
    const rise = (el: Element) => (order: number) => {
      const big = (el as HTMLElement).offsetWidth > innerWidth * .4;
      el.animate([
        { opacity: 0, transform: big ? "perspective(1400px) translateY(150px) rotateX(16deg) scale(.93)" : "perspective(900px) translateY(170px) rotateX(34deg) scale(.86)" },
        { opacity: 1, offset: .22 },
        { opacity: 1 },
      ], { duration: big ? 1150 : 1250, delay: Math.min(order, 9) * 85, easing: big ? EASE : LAND, fill: "backwards" });
    };
    const lift = (el: Element) => () => {
      el.animate([
        { clipPath: "inset(0 -10% 100% -10%)", transform: "translateY(90%) rotate(2deg)" },
        { clipPath: "inset(-20% -10% -30% -10%)" },
      ], { duration: 950, easing: EASE });
    };

    let frame = 0;
    const look = () => {
      frame = 0;
      document.querySelectorAll(`${HOME},${OTHER}`).forEach(el => { if (!el.parentElement?.closest("[data-dm]")) hold(el, rise(el)); });
      document.querySelectorAll(HEADS).forEach(el => { if (!el.closest("[data-dm],.ps-stage,[role=dialog]")) hold(el, lift(el)); });
    };
    look();
    // Some sections arrive later than this script.
    const news = new MutationObserver(() => { frame ||= requestAnimationFrame(look); });
    news.observe(document.body, { childList: true, subtree: true });

    // Scenes that turn with the mouse.
    let turn = 0, x = 0, y = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1;
      turn ||= requestAnimationFrame(() => {
        turn = 0;
        document.querySelectorAll<HTMLElement>(".hb,.nb-scene").forEach(s => {
          const b = s.getBoundingClientRect();
          if (b.bottom < 0 || b.top > innerHeight) return;
          s.style.setProperty("--tx", x.toFixed(3)); s.style.setProperty("--ty", y.toFixed(3));
        });
      });
    };
    addEventListener("pointermove", onMove, { passive: true });
    const all = () => waiting.forEach((_, el) => el.removeAttribute("data-dm"));
    addEventListener("beforeprint", all);
    return () => {
      cancelAnimationFrame(frame); cancelAnimationFrame(turn); news.disconnect(); eye.disconnect(); all();
      removeEventListener("pointermove", onMove); removeEventListener("beforeprint", all);
    };
  }, [path]);
  return null;
}
