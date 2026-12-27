"use client";

import { useState, type KeyboardEvent } from "react";
import type { Dictionary, Locale } from "@/i18n";
import ShowcaseView, { showcaseBase } from "./ShowcaseView";

export default function HomeShowcase({ t, lang, initialIndex = 2 }: { t: Dictionary["showcase"]; lang: Locale; initialIndex?: number }) {
  const count = showcaseBase.length;
  const [index, setIndex] = useState(initialIndex);
  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const vertical = window.matchMedia("(min-width: 801px)").matches;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const nextKeys = vertical ? ["ArrowDown"] : [rtl ? "ArrowLeft" : "ArrowRight"];
    const prevKeys = vertical ? ["ArrowUp"] : [rtl ? "ArrowRight" : "ArrowLeft"];
    let next = index;
    if (nextKeys.includes(event.key)) next = (index + 1) % count;
    else if (prevKeys.includes(event.key)) next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else return;
    event.preventDefault();
    setIndex(next);
    (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  }
  return <ShowcaseView t={t} lang={lang} index={index} onSelect={setIndex} onTabKey={onTabKey}/>;
}
