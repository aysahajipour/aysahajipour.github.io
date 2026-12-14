"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import type { Dictionary } from "@/i18n";
import fa from "@/i18n/dictionaries/fa";
import "./pixel-effect-toggle.css";

export default function PixelEffectToggle({ t = fa.pixelToggle }: { t?: Dictionary["pixelToggle"] }) {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(window.localStorage.getItem("yeksel-pixel-enabled") !== "off");
  }, []);

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    window.localStorage.setItem("yeksel-pixel-enabled", next ? "on" : "off");
    window.dispatchEvent(new CustomEvent("yeksel-pixel-enabled", { detail: next }));
  }

  return <button type="button" className="pixel-effect-toggle" onClick={toggle} aria-pressed={enabled} aria-label={enabled ? t.turnOff : t.turnOn} title={enabled ? t.turnOff : t.turnOn}>
    <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
    <span>{t.label}</span>
    <span className="pixel-effect-status">{enabled ? t.on : t.off}</span>
  </button>;
}
