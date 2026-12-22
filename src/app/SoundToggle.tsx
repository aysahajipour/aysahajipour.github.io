"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { Locale } from "@/i18n";
import { playClick, setSoundEnabled, soundEnabled } from "./sound";

const labels: Record<Locale, string> = { fa: "صدای کلیک", en: "Click sounds", fr: "Sons des clics", ar: "أصوات النقر" };

/** Mutes the click sounds. Shown only where they exist: wide screens with a mouse (see studio-effects.css). */
export default function SoundToggle({ lang }: { lang: Locale }) {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(soundEnabled()); }, []);
  const toggle = () => {
    setSoundEnabled(!on);
    setOn(!on);
    if (!on) playClick("switch");
  };
  return <button type="button" className="theme-toggle sound-toggle" onClick={toggle} aria-pressed={on} aria-label={labels[lang]} title={labels[lang]}>
    {on ? <Volume2 size={17} aria-hidden="true"/> : <VolumeX size={17} aria-hidden="true"/>}
  </button>;
}
