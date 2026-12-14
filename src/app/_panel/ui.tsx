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
      const [view, arg = ""] = decodeURIComponent(window.location.hash.slice(1)).split("/");
      setState([(view || fallback) as T, arg]);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [fallback]);
  const go = useCallback((view: T, arg?: string) => {
    window.location.hash = arg ? `${view}/${arg}` : view;
    window.scrollTo({ top: 0 });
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
      <Link href="/" className="p-logo" aria-label="صفحه اصلی"><span className="p-logo-mark">A<span>✳</span></span><span>AYSA<br />HAJIPOUR</span></Link>
      <div className="p-top-user"><span className="p-avatar" aria-hidden="true">{(profile.full_name || profile.email).slice(0, 1)}</span><span><strong>{profile.full_name || "کاربر"}</strong><small dir="ltr">{profile.email}</small></span></div>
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
