"use client";

import { useEffect, useRef, useState } from "react";
import { LogIn, UserPlus, X } from "lucide-react";
import "./signup-prompt.css";

const KEY = "signup-prompt-closed";
const QUIET_DAYS = 3;

/** Persian home page: a few seconds after arrival, invite visitors who are not signed in to create the free
 *  account that unlocks the demos. Closing it keeps it away for a few days. Signed-in visitors never see it:
 *  Supabase keeps its session under an sb-…-auth-token key, read here without loading the Supabase client. */
export default function SignupPrompt() {
  const [open, setOpen] = useState(false);
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    try {
      if (Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k))) return;
      const closed = Number(localStorage.getItem(KEY) || 0);
      if (closed && Date.now() - closed < QUIET_DAYS * 864e5) return;
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
      const persian = langs.some(l => /^fa\b/i.test(l)) || Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Tehran";
      if (!persian && !localStorage.getItem("site-lang")) return; // gets the English hint instead
    } catch { return; }
    const id = window.setTimeout(() => setOpen(true), 4000);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  function close() { setOpen(false); try { localStorage.setItem(KEY, String(Date.now())); } catch {} }
  if (!open) return null;
  return <div className="sp-backdrop" onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="sp-dialog" role="dialog" aria-modal="true" aria-labelledby="sp-title" aria-describedby="sp-body">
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
