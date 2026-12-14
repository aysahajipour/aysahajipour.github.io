"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpLeft } from "lucide-react";

/** Floating order button: hidden while the hero (which has its own order button) is on screen. */
export default function OrderFab({ label, href }: { label: string; href: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("main-content");
    if (!hero || !("IntersectionObserver" in window)) { setShow(true); return; }
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0 });
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  return <Link prefetch={false} href={href} className={`order-fab${show ? "" : " is-hidden"}`} aria-hidden={!show} tabIndex={show ? undefined : -1}>{label} <ArrowUpLeft size={17} /></Link>;
}
