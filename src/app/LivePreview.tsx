"use client";

import { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { hasDemoSession } from "@/lib/demoAccess";

/** Desktop and phone widths the real demo is laid out at before it is scaled into the frame. */
const DESKTOP_WIDTH = 1280;
const PHONE_WIDTH = 390;

/**
 * The real demo site, scaled down inside the home showcase frame.
 * A screenshot shows at once; the live page loads behind it only once the frame is on screen,
 * and fades in when ready. On Save-Data connections only the screenshot is shown.
 */
export default function LivePreview({ slug, title, lockedLabel }: { slug: string; title: string; lockedLabel?: string }) {
  // Signed-out visitors see only the screenshot and a lock: the live demo needs an account.
  const [locked, setLocked] = useState(false);
  useEffect(() => { setLocked(!hasDemoSession()); }, []);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const resize = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    resize.observe(el);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !saveData && hasDemoSession()) { setVisible(true); seen.disconnect(); }
    }, { rootMargin: "200px" });
    seen.observe(el);
    return () => { resize.disconnect(); seen.disconnect(); };
  }, []);

  const pageWidth = size && size.width < 520 ? PHONE_WIDTH : DESKTOP_WIDTH;
  const scale = size ? size.width / pageWidth : 0;

  return <div ref={box} className={`concept-live${ready ? " is-ready" : ""}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="concept-live-poster" src={`/showcase/previews/${slug}.webp`} alt="" width={800} height={500} loading="lazy" decoding="async"/>
    {locked && lockedLabel && <span className="concept-live-lock"><Lock size={15} aria-hidden="true"/>{lockedLabel}</span>}
    {!locked && visible && size && scale > 0 && <iframe
      src={`/showcase/${slug}/index.html`}
      title={title}
      tabIndex={-1}
      aria-hidden="true"
      loading="lazy"
      onLoad={() => setReady(true)}
      style={{ width: pageWidth, height: Math.ceil(size.height / scale), transform: `scale(${scale})` }}
    />}
  </div>;
}
