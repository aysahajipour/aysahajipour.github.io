"use client";

import { useEffect } from "react";
import { playClick, soundEnabled } from "./sound";

const cards = ".real-project-card,.capability-card,.v2-package";
const clickable = "button,summary,a[href],[role=button]";

/** For a mouse only: a light that follows the pointer over cards, and a quiet click sound.
 *  One delegated listener; styles are in studio-effects.css. */
export default function StudioEffects() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(clickable);
      if (!el || el.matches(".sound-toggle") || !soundEnabled()) return;
      playClick(el.matches("summary,[aria-pressed],[aria-expanded]") ? "switch" : "tick");
    };
    let frame = 0;
    let last: PointerEvent | null = null;
    const update = () => {
      frame = 0;
      const card = (last?.target as Element | null)?.closest?.<HTMLElement>(cards);
      if (!last || !card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--fx-x", `${last.clientX - box.left}px`);
      card.style.setProperty("--fx-y", `${last.clientY - box.top}px`);
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; last = e; frame ||= requestAnimationFrame(update); };
    document.addEventListener("click", onClick);
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);
  return null;
}
