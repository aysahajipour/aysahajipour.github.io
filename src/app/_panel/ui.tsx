"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Info, LogOut } from "lucide-react";
import { getBackend, panelMode } from "@/lib/panel/backend";
import { DEMO_ADMIN } from "@/lib/panel/local";
import { PanelError, statusLabels, type Backend, type OrderStatus, type Profile } from "@/lib/panel/types";
import "./panel.css";

const dateFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" });
const shortFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });
export const fmtDate = (iso: string) => dateFmt.format(new Date(iso));
export const fmtDay = (iso: string) => shortFmt.format(new Date(iso));
export const shortId = (id: string) => id.slice(0, 6).toUpperCase();

/** Persian/Arabic digits → ASCII, so tel: links and admin search work. */
export const normalizeDigits = (v: string) => v.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));
/** Empty is fine (phone is optional); otherwise an Iranian mobile or an international number. */
export const phoneOk = (v: string) => !v || /^(\+98|0098|0)?9\d{9}$/.test(v.replace(/[\s-]/g, "")) || /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, ""));

/** Error that Supabase put in the URL after an email or OAuth link (expired or already used). */
export function urlAuthError(): string {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search + "&" + window.location.hash.slice(1));
  const code = params.get("error_code") || params.get("error");
  if (!code) return "";
  if (/otp_expired|expired/i.test(code + (params.get("error_description") ?? ""))) return "این لینک منقضی شده یا قبلاً استفاده شده است. دوباره درخواست بده.";
  if (/access_denied/i.test(code)) return "ورود لغو شد یا اجازه داده نشد. دوباره امتحان کن.";
  return "ورود با این لینک انجام نشد. دوباره امتحان کن؛ اگر لینک را در مرورگر دیگری باز کرده‌ای، آن را در همان مرورگری باز کن که درخواست دادی.";
}

/** Removes Supabase's ?error=… / #error=… from the address bar once the message is on screen. */
export function clearUrlAuthError() {
  if (typeof window === "undefined") return;
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  for (const key of ["error", "error_code", "error_description"]) params.delete(key);
  const query = params.toString();
  const keepHash = hash && !/(^#|&)error/.test(hash) ? hash : "";
  window.history.replaceState(window.history.state, "", pathname + (query ? `?${query}` : "") + keepHash);
}

/** Runs `fn` every `ms` while the tab is visible, and once more when the visitor comes back to it. */
export function usePolling(fn: () => void, ms: number, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") fn(); }, ms);
    const onVisible = () => { if (document.visibilityState === "visible") fn(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [fn, ms, enabled]);
}

export function UnreadDot() {
  return <span className="p-dot" role="img" aria-label="تازه" title="پیام یا تغییر تازه" />;
}

export function errorMessage(e: unknown) {
  return e instanceof PanelError ? e.message : "خطایی پیش آمد. دوباره تلاش کن.";
}

/** Session + profile for either panel. */
export function usePanel() {
  const [api, setApi] = useState<Backend | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const b = await getBackend();
    setApi(b);
    try { setProfile(await b.getProfile()); } catch { setProfile(null); }
    setLoading(false);
  }, []);

  useEffect(() => {
    let off = () => {};
    void refresh();
    void getBackend().then(b => { off = b.onAuthChange(() => void refresh()); });
    return () => off();
  }, [refresh]);

  return { api, profile, loading, refresh };
}

/** Keeps the current view in the URL hash so reloads and the back button work. */
export function useHashView<T extends string>(fallback: T): [T, string, (view: T, arg?: string) => void] {
  const [state, setState] = useState<[T, string]>([fallback, ""]);
  useEffect(() => {
    const read = () => {
      let raw = window.location.hash.slice(1);
      try { raw = decodeURIComponent(raw); } catch { raw = ""; }
      // Supabase may leave #error=… in the URL; that is not a view.
      if (raw.includes("=")) raw = "";
      const [view, arg = ""] = raw.split("/");
      setState([(view || fallback) as T, arg]);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [fallback]);
  const go = useCallback((view: T, arg?: string) => {
    window.location.hash = arg ? `${view}/${arg}` : view;
    window.scrollTo({ top: 0 });
    // Move keyboard/screen-reader focus to the new view's heading.
    window.setTimeout(() => { const h = document.querySelector<HTMLElement>(".p-main h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, 60);
  }, []);
  return [state[0], state[1], go];
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`p-status p-status-${status}`}>{statusLabels[status]}</span>;
}

export function DemoBanner({ admin = false }: { admin?: boolean }) {
  if (panelMode !== "local") return null;
  return <div className="p-demo" role="note">
    <Info size={18} aria-hidden="true" />
    <p><strong>حالت نمایشی:</strong> همهٔ اطلاعات فقط در همین مرورگر ذخیره می‌شود و برای کسی ارسال نمی‌شود.
      {admin ? <> برای دیدن پنل ادمین با <code dir="ltr">{DEMO_ADMIN.email}</code> و رمز <code dir="ltr">{DEMO_ADMIN.password}</code> وارد شو.</> : <> برای سفارش قطعی، بعد از ثبت، از واتساپ هم خبر بده.</>}
    </p>
  </div>;
}

type NavItem<T extends string> = { id: T; label: string; icon: React.ReactNode; badge?: number };

export function Shell<T extends string>({ title, kicker, profile, nav, active, onNav, onSignOut, children }: {
  title: string; kicker: string; profile: Profile; nav: NavItem<T>[]; active: T; onNav: (id: T) => void; onSignOut: () => void; children: React.ReactNode;
}) {
  return <div className="p-page">
    <header className="p-top">
      <Link href="/" className="p-logo" aria-label="صفحه اصلی"><span className="p-logo-mark">A<span>✳</span></span><span>AISA<br />HAJIPOUR</span></Link>
      <div className="p-top-user"><span className="p-avatar" aria-hidden="true">{(profile.full_name || profile.email).slice(0, 1)}</span><span><strong>{profile.full_name || "کاربر"}</strong><small dir="ltr">{profile.email}</small></span>
        <button type="button" className="p-top-signout" onClick={onSignOut} aria-label="خروج از حساب" title="خروج"><LogOut size={18} /></button></div>
    </header>
    <div className="p-layout">
      <nav className="p-side" aria-label={title}>
        <div className="p-side-head"><small>{kicker}</small><strong>{title}</strong></div>
        {nav.map(item => <button key={item.id} type="button" className={active === item.id ? "on" : ""} aria-current={active === item.id ? "page" : undefined} onClick={() => onNav(item.id)}>
          {item.icon}<span>{item.label}</span>{item.badge ? <b>{item.badge.toLocaleString("fa-IR")}</b> : null}
        </button>)}
        <button type="button" className="p-signout" onClick={onSignOut}><LogOut size={18} /><span>خروج</span></button>
      </nav>
      <main className="p-main" id="main-content">{children}</main>
    </div>
  </div>;
}

export function Loading() {
  return <div className="p-page p-center" aria-busy="true"><div className="p-spinner" /><p>در حال بارگذاری…</p></div>;
}

export function Empty({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return <div className="p-empty"><strong>{title}</strong><p>{text}</p>{action}</div>;
}
