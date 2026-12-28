"use client";

import ThemeToggle from "../ThemeToggle";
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
  // Supabase removes ?code= once it has signed the visitor in. Still there: the link was opened in another browser.
  if (!code) return params.get("code") ? "با این لینک ورود انجام نشد. اگر تازه ایمیلت را تأیید کرده‌ای، همین‌جا وارد شو. اگر برای رمز تازه آمده‌ای، لینک را در همان مرورگری باز کن که درخواست دادی." : "";
  if (/otp_expired|expired/i.test(code + (params.get("error_description") ?? ""))) return "این لینک منقضی شده یا قبلاً استفاده شده است. دوباره درخواست بده.";
  if (/access_denied/i.test(code)) return "ورود لغو شد یا اجازه داده نشد. دوباره امتحان کن.";
  return "ورود با این لینک انجام نشد. دوباره امتحان کن؛ اگر لینک را در مرورگر دیگری باز کرده‌ای، آن را در همان مرورگری باز کن که درخواست دادی.";
}

/** Removes Supabase's ?error=… / #error=… from the address bar once the message is on screen. */
export function clearUrlAuthError() {
  if (typeof window === "undefined") return;
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  for (const key of ["code", "error", "error_code", "error_description"]) params.delete(key);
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
  // The server could not be asked. That is not the same as signed out, so the last known profile stays.
  const [offline, setOffline] = useState(false);

  const refresh = useCallback(async () => {
    try { const b = await getBackend(); setApi(b); setProfile(await b.getProfile()); setOffline(false); } catch { setOffline(true); }
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  // After the answer is on screen, not before: otherwise a member can see the sign-in form for a moment.
  useEffect(() => { if (!loading) delete document.documentElement.dataset.member; }, [loading]);
  // Follows `api`, so it also starts when the server was reached only at the second try.
  useEffect(() => api?.onAuthChange(() => void refresh()), [api, refresh]);

  return { api, profile, loading, offline, refresh };
}

/** After sign-out: back to the default view, with no bare "#" left in the address bar. */
export function clearViewHash() {
  window.history.replaceState(null, "", window.location.pathname);
  // replaceState does not fire hashchange; useHashView listens for it to reset the view.
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** Keeps the current view in the URL hash so reloads and the back button work. */
export function useHashView<T extends string>(fallback: T, views: readonly T[]): [T, string, (view: T, arg?: string) => void] {
  const [state, setState] = useState<[T, string]>([fallback, ""]);
  useEffect(() => {
    const read = () => {
      let raw = window.location.hash.slice(1);
      try { raw = decodeURIComponent(raw); } catch { raw = ""; }
      // Supabase may leave #error=… in the URL; that is not a view.
      if (raw.includes("=")) raw = "";
      const [view, arg = ""] = raw.split("/");
      setState(views.includes(view as T) ? [view as T, arg] : [fallback, ""]);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallback]);
  const go = useCallback((view: T, arg?: string) => {
    window.location.hash = arg ? `${view}/${arg}` : view;
    window.scrollTo({ top: 0 });
    // Move keyboard/screen-reader focus to the new view's heading (every view has exactly one h1;
    // while a view is still loading, to the main region instead).
    window.setTimeout(() => {
      const h = document.querySelector<HTMLElement>(".p-main h1:not([hidden] *)") ?? document.querySelector<HTMLElement>(".p-main");
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }, 60);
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
    <p><strong>حالت نمایشی:</strong> همه‌ی اطلاعات فقط در همین مرورگر ذخیره می‌شود و برای کسی ارسال نمی‌شود.
      {admin ? <> برای دیدن پنل ادمین با <code dir="ltr">{DEMO_ADMIN.email}</code> و رمز <code dir="ltr">{DEMO_ADMIN.password}</code> وارد شو.</> : <> برای سفارش قطعی، بعد از ثبت، از واتساپ هم خبر بده.</>}
    </p>
  </div>;
}

type NavItem<T extends string> = { id: T; label: string; icon: React.ReactNode; badge?: number };

export function Shell<T extends string>({ title, kicker, profile, nav, active, onNav, onSignOut, children }: {
  title: string; kicker: string; profile: Profile; nav: NavItem<T>[]; active: T; onNav: (id: T) => void; onSignOut: () => void; children: React.ReactNode;
}) {
  // After sign-in/sign-up the auth form unmounts and focus would fall back to <body>:
  // land it on the first view's heading instead.
  useEffect(() => {
    // The sign-in form can be longer than the screen; the panel itself starts at the top.
    window.scrollTo({ top: 0, behavior: "instant" });
    const t = window.setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const h = document.querySelector<HTMLElement>(".p-main h1:not([hidden] *)") ?? document.querySelector<HTMLElement>(".p-main");
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }, 60);
    return () => window.clearTimeout(t);
  }, []);
  return <div className="p-page">
    <header className="p-top">
      <Link prefetch={false} href="/" className="p-logo" ><span className="p-logo-mark" aria-hidden="true">&lt;/&gt;</span><span>limestack<b>.dev</b></span><span className="p-sr"> · صفحه‌ی اصلی</span></Link>
      <div className="p-top-user"><ThemeToggle lang="fa"/><span className="p-avatar" aria-hidden="true">{(profile.full_name || profile.email).slice(0, 1)}</span><span><strong>{profile.full_name || "کاربر"}</strong><small dir="ltr">{profile.email}</small></span>
        <button type="button" className="p-top-signout" onClick={onSignOut} aria-label="خروج از حساب" title="خروج"><LogOut size={18} /></button></div>
    </header>
    <div className="p-layout">
      <nav className="p-side" aria-label={title}>
        <div className="p-side-head"><small>{kicker}</small><strong>{title}</strong></div>
        {nav.map(item => <button key={item.id} type="button" className={active === item.id ? "on" : ""} aria-current={active === item.id ? "page" : undefined} onClick={() => onNav(item.id)}>
          {item.icon}<span>{item.label}</span>{item.badge ? <b>{item.badge.toLocaleString("fa-IR")}<span className="p-sr"> مورد تازه</span></b> : null}
        </button>)}
        <button type="button" className="p-signout" onClick={onSignOut}><LogOut size={18} /><span>خروج</span></button>
      </nav>
      <main className="p-main" id="main-content">{children}</main>
    </div>
  </div>;
}

export function Loading({ wait = false }: { /** Shown only to visitors who probably have an account (theme.ts). */ wait?: boolean }) {
  return <div className={`p-page p-center${wait ? " p-wait" : ""}`} aria-busy="true"><div className="p-spinner" /><p>در حال بارگذاری…</p></div>;
}

/** The panel could not reach the server and does not know who this is yet. */
export function Offline({ onRetry }: { onRetry: () => void }) {
  return <div className="p-page p-center"><Empty heading title="اتصال برقرار نشد" text="اینترنتت را بررسی کن. حسابت سر جایش است و لازم نیست دوباره وارد شوی."
    action={<button type="button" className="p-btn p-btn-primary" onClick={onRetry}>تلاش دوباره</button>} /></div>;
}

/** `heading`: the empty state is the whole view, so its title is the view's h1. */
export function Empty({ title, text, action, heading = false }: { title: string; text: string; action?: React.ReactNode; heading?: boolean }) {
  return <div className="p-empty">{heading ? <h1 className="p-empty-title">{title}</h1> : <strong>{title}</strong>}<p>{text}</p>{action}</div>;
}
