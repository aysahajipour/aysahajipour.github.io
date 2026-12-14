"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpLeft, MessageCircle } from "lucide-react";
import "./order-callout.css";

/** True once the hero (which has its own order button) has scrolled away, and the brief form it leads to is not on screen. */
function useHeroOut() {
  const [out, setOut] = useState(false);
  useEffect(() => {
    const targets = ["main-content", "project-brief"].map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length || !("IntersectionObserver" in window)) { setOut(true); return; }
    const visible = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
      setOut(visible.size === 0);
    }, { threshold: 0 });
    targets.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return out;
}

/** Floating order button (tablet widths): hidden while the hero or the brief form is on screen. */
export default function OrderFab({ label, href }: { label: string; href: string }) {
  const show = useHeroOut();
  return <Link prefetch={false} href={href} className={`order-fab${show ? "" : " is-hidden"}`} aria-hidden={!show} tabIndex={show ? undefined : -1}>{label} <ArrowUpLeft size={17} /></Link>;
}

/** Sticky action bar on phones: hidden while the hero or the brief form is on screen, otherwise it keeps ordering and WhatsApp in reach. */
export function MobileCtaBar({ label, href, whatsapp }: { label: string; href: string; whatsapp: string }) {
  const show = useHeroOut();
  return <div className={`mobile-cta-bar${show ? "" : " is-hidden"}`} inert={!show}>
    <Link prefetch={false} href={href} className="mobile-cta-main">{label}</Link>
    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mobile-cta-wa" aria-label="WhatsApp"><MessageCircle size={20} aria-hidden="true"/></a>
  </div>;
}
