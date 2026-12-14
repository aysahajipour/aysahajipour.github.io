"use client";

import { useState } from "react";
import type { Dictionary, Locale } from "@/i18n";
import ServicesView from "./ServicesView";

export default function ServicesShowcase({ t, kicker, lang, initialIndex = 0 }: { t: Dictionary["services"]; kicker: string; lang: Locale; initialIndex?: number }) {
  const [selected, setSelected] = useState(initialIndex);
  return <ServicesView t={t} kicker={kicker} lang={lang} selected={selected} onSelect={setSelected}/>;
}
