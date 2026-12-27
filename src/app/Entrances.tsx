"use client";

import { useEffect } from "react";
import { EASE, playOnce } from "./motion";

/** Cards of the home page lift into place once, in a short row-by-row wave, as each block arrives. They are never faded. */
const groups = ".dg-grid,.real-projects-grid,.capabilities-grid,.v2-packages-grid";

export default function Entrances() {
  useEffect(() => {
    const far = window.matchMedia("(max-width: 640px)").matches ? 14 : 26;
    const stop = Array.from(document.querySelectorAll(groups)).map(group => playOnce(group, () =>
      Array.from(group.children).filter(card => (card as HTMLElement).offsetParent).map((card, i) =>
        // "translate" leaves "transform" free for the hover styles.
        card.animate({ translate: [`0 ${far + i * 6}px`, "0 0"] }, { duration: 620, delay: Math.min(i, 5) * 55, easing: EASE, fill: "backwards" })), .12));
    return () => stop.forEach(end => end());
  }, []);
  return null;
}
