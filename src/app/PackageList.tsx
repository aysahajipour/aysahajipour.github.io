"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Locale } from "@/i18n/config";

const words: Record<Locale, [open: string, close: string]> = {
  fa: ["چه چیزهایی دارد؟", "بستن فهرست"],
  en: ["What is included?", "Close the list"],
  fr: ["Que contient-il ?", "Fermer la liste"],
  ar: ["ماذا تتضمن؟", "إغلاق القائمة"],
};

/** What a package includes. Phones show a button first, so all prices fit in a short scroll; wider screens always show the list. */
export default function PackageList({ lang, name, children }: { lang: Locale; name: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <>
    <button type="button" className="v2-package-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>{words[lang][open ? 1 : 0]}<span className="sr-only"> {name}</span> <ChevronDown size={17} aria-hidden="true"/></button>
    <div id={id} className={`v2-package-list${open ? " is-open" : ""}`}>{children}</div>
  </>;
}
