"use client";

import { useEffect } from "react";
import { playClick, soundEnabled } from "./sound";

const cards = ".real-project-card,.capability-card,.v2-package";
const clickable = "button,summary,a[href],[role=button]";

/** Pointer effects of the home page, for a mouse only: a light that follows the pointer over cards, a slight 3D tilt,
 *  buttons that lean towards the pointer, and a quiet click sound. One delegated listener; styles are in studio-effects.css. */
export default function StudioEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".studio-home");
    if (!root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(clickable);
      if (!el || el.matches(".sound-toggle") || !soundEnabled()) return;
      playClick(el.matches("summary,[aria-pressed],[aria-expanded]") ? "switch" : "tick");
    };
    document.addEventListener("click", onClick);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last: PointerEvent | null = null;
    let card: HTMLElement | null = null;
    let button: HTMLElement | null = null;
    const editor = root.querySelector<HTMLElement>(".hero-code-editor");
    const clear = (el: HTMLElement | null, ...names: string[]) => names.forEach(n => el?.style.removeProperty(n));

    const update = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const target = e.target as Element | null;
      const nextCard = target?.closest?.<HTMLElement>(cards) ?? null;
      if (nextCard !== card) { clear(card, "--fx-rx", "--fx-ry"); card = nextCard; }
      if (card) {
        const box = card.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
        card.style.setProperty("--fx-x", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--fx-y", `${(y * 100).toFixed(1)}%`);
        card.style.setProperty("--fx-ry", `${((x - .5) * 5).toFixed(2)}deg`);
        card.style.setProperty("--fx-rx", `${((.5 - y) * 5).toFixed(2)}deg`);
      }
      const nextButton = target?.closest?.<HTMLElement>(".v2-primary") ?? null;
      if (nextButton !== button) { clear(button, "translate"); button = nextButton; }
      if (button) {
        const box = button.getBoundingClientRect();
        button.style.translate = `${((e.clientX - box.left - box.width / 2) * .12).toFixed(1)}px ${((e.clientY - box.top - box.height / 2) * .18).toFixed(1)}px`;
      }
      if (editor && window.scrollY < window.innerHeight) {
        editor.style.setProperty("--fx-ry", `${((e.clientX / window.innerWidth - .5) * 9).toFixed(2)}deg`);
        editor.style.setProperty("--fx-rx", `${((.5 - e.clientY / window.innerHeight) * 7).toFixed(2)}deg`);
      }
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; last = e; frame ||= requestAnimationFrame(update); };
    if (!still) document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);
  return null;
}
