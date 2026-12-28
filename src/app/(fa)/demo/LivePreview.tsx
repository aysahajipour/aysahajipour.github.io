"use client";

import { useEffect, useRef, useState } from "react";
import { demoSite, lookShot } from "@/lib/demos";
import { to } from "@/i18n/edition";

/** What the page in the frame is laid out for; the frame is then scaled to the room there is. */
const WIDE = 1366, PHONE = 390;

/**
 * The real sample site in a frame, with the visitor's own name written into it (public/showcase/base.js listens).
 * Until the site has loaded, its picture stands in, so a change of design shows at once.
 */
export default function LivePreview({ slug, look, brand, title, phone, full, onEscape }: { slug: string; look: number; brand: string; title: string; phone: boolean; full: boolean; onEscape: () => void }) {
  const stage = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const src = demoSite(slug, look);
  const [ready, setReady] = useState("");
  // What went wrong with which address: no answer, or the session is gone.
  const [trouble, setTrouble] = useState<{ src: string; kind: "failed" | "locked" } | null>(null);
  const [tries, setTries] = useState(0);
  const escape = useRef(onEscape);
  const name = useRef(brand);
  useEffect(() => { escape.current = onEscape; name.current = brand; });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setRoom({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const tell = () => frame.current?.contentWindow?.postMessage({ type: "aisa-name", name: name.current }, window.location.origin);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const type = e.data?.type;
      if (type === "aisa-escape") escape.current();
      if (type === "aisa-failed" || type === "aisa-locked") setTrouble({ src, kind: type === "aisa-locked" ? "locked" : "failed" });
      if (type !== "aisa-ready") return;
      setTrouble(null);
      tell();
      setReady(src);
    };
    window.addEventListener("message", onMessage);
    tell();
    return () => window.removeEventListener("message", onMessage);
  }, [src, brand]);

  // A connection that hangs sends no message at all.
  useEffect(() => {
    if (ready === src) return;
    const id = window.setTimeout(() => setTrouble(now => now?.src === src ? now : { src, kind: "failed" }), 20000);
    return () => window.clearTimeout(id);
  }, [src, ready, tries]);
  const problem = trouble?.src === src && ready !== src ? trouble.kind : null;

  // On a real phone the full view is the phone itself: no scaling.
  const natural = phone ? PHONE : WIDE;
  const width = phone && full && room.w < 700 ? room.w : natural;
  const scale = !room.w ? 0 : phone && room.w > PHONE ? 1 : room.w / width;
  return <div ref={stage} className={`live${phone ? " live-phone" : ""}${ready === src ? " is-ready" : ""}`}>
    <div className="live-page" style={{ width: Math.min(room.w, width * scale) || undefined }}>
      <div key={src} className="live-still" style={{ backgroundImage: `url("${lookShot(slug, look, phone)}")` }} aria-hidden="true" />
      {scale > 0 && <iframe ref={frame} key={`${src}-frame-${tries}`} src={src} title={title} tabIndex={full || !phone ? undefined : -1} style={{ width, height: room.h / scale, transform: `scale(${scale})` }} />}
    </div>
    {problem && <div className="live-trouble" role="alert">
      {problem === "failed"
        ? <><p>نمونه باز نشد. شاید اینترنت قطع شده باشد.</p><button type="button" className="studio-main" onClick={() => { setTrouble(null); setTries(n => n + 1); }}>دوباره امتحان کن</button></>
        : <><p>برای دیدن زنده‌اش دوباره وارد حسابت شو.</p><a className="studio-main" href={to(`/account/?next=${encodeURIComponent(window.location.pathname + window.location.search)}`)}>ورود به حساب</a></>}
    </div>}
  </div>;
}
