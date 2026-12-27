"use client";

import { useEffect, useRef, useState } from "react";
import { LogIn, UserPlus, X } from "lucide-react";
import { useBackClose } from "./useBackClose";
import "./signup-prompt.css";

const KEY = "signup-prompt-closed";

/** Persian home page: once the opening scene has played, invite visitors who are not signed in to create the free
 *  account that unlocks the demos. Closing it keeps it away for the rest of the visit (browser session). Signed-in visitors never see it:
 *  Supabase keeps its session under an sb-…-auth-token key, read here without loading the Supabase client. */
export default function SignupPrompt() {
  const [open, setOpen] = useState(false);
  const first = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      if (Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k))) return;
      if (sessionStorage.getItem(KEY)) return; // closed earlier in this visit
    } catch { return; }
    // Never over the order form or the menu: look again a little later instead.
    let id = 0;
    const ask = () => {
      const form = document.getElementById("project-brief")?.getBoundingClientRect();
      const busy = window.location.hash === "#project-brief" || (form && form.top < window.innerHeight * .8 && form.bottom > 0)
        || document.documentElement.classList.contains("mm-locked") || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
      if (busy) id = window.setTimeout(ask, 8000); else setOpen(true);
    };
    id = window.setTimeout(ask, 2600);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const root = document.documentElement;
    root.classList.add("mm-locked");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      const items = dialog.current?.querySelectorAll<HTMLElement>("a[href],button");
      if (!items?.length) return;
      const start = items[0], end = items[items.length - 1];
      if (e.shiftKey && document.activeElement === start) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); start.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { root.classList.remove("mm-locked"); window.removeEventListener("keydown", onKey); };
  }, [open]);
  useBackClose(open, close);
  function close() { setOpen(false); try { sessionStorage.setItem(KEY, "1"); } catch {} }
  if (!open) return null;
  return <div className="sp-backdrop" onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div ref={dialog} className="sp-dialog" role="dialog" aria-modal="true" aria-labelledby="sp-title" aria-describedby="sp-body">
      <div className="sp-bar" dir="ltr"><i/><i/><i/><span>signup<b>.sh</b></span><button type="button" onClick={close} aria-label="بستن"><X size={16}/></button></div>
      <div className="sp-content">
        <p className="sp-comment" dir="ltr">{"// free account · 30 seconds"}</p>
        <h2 id="sp-title">یک حساب رایگان، <em>دسترسی کامل.</em></h2>
        <p id="sp-body">با ثبت‌نام، همهٔ دموهای زنده را کامل می‌بینی، سبک دلخواهت را در دموساز می‌سازی و سفارشت را از پنل خودت پیگیری می‌کنی.</p>
        <div className="sp-actions">
          <a ref={first} href="/account/?signup=1" className="sp-primary" onClick={close}><UserPlus size={17}/> ثبت‌نام رایگان</a>
          <a href="/account/" className="sp-ghost" onClick={close}><LogIn size={17}/> ورود</a>
        </div>
        <button type="button" className="sp-later" onClick={close}>بعداً</button>
      </div>
    </div>
  </div>;
}
