"use client";
import { useEffect, useRef, useState } from "react";
import type { Currency } from "@/lib/packages";

const KEY = "aysa:currency";

/** Switches the starter-package prices between USD and Toman; both are in the HTML, CSS shows one. */
export default function CurrencyToggle({ initial, label, usd, irt }: { initial: Currency; label: string; usd: string; irt: string }) {
  const [cur, setCur] = useState<Currency>(initial);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { const saved = localStorage.getItem(KEY); if (saved === "usd" || saved === "irt") setCur(saved); } catch { /* storage blocked */ }
  }, []);
  useEffect(() => { ref.current?.closest<HTMLElement>(".v2-packages")?.setAttribute("data-cur", cur); }, [cur]);
  const pick = (c: Currency) => { setCur(c); try { localStorage.setItem(KEY, c); } catch { /* ignore */ } };
  return <div ref={ref} className="v2-cur-toggle" role="group" aria-label={label}>
    <span aria-hidden="true">{label}</span>
    <button type="button" aria-pressed={cur === "irt"} onClick={() => pick("irt")}>{irt}</button>
    <button type="button" aria-pressed={cur === "usd"} onClick={() => pick("usd")}>{usd}</button>
  </div>;
}
