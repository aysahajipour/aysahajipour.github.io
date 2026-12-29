"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Anonymous visit statistics for the admin panel (see supabase/visit-stats.sql).
 *
 * Each page view is sent with a random visitor id kept in localStorage and a random visit (session) id
 * that changes after 30 minutes without activity. The time a page is actually on screen (tab visible)
 * is reported while the visitor reads it and again when they leave. No cookies, no IP address, no
 * names: the referrer is reduced to its host name. Calls go straight to two database functions with
 * fetch, so the Supabase SDK is not loaded on public pages.
 *
 * Not counted: the panels (/admin, /account), search engines and other robots, browsers driven by automation, and the site owner's own
 * browser once it has opened the admin panel (NO_TRACK_KEY, set by AdminApp, which also has its earlier visits left out).
 */
export const NO_TRACK_KEY = "aysa-no-track";
export const VISITOR_KEY = "aysa-visitor";
const SESSION_KEY = "aysa-visit";
const SESSION_IDLE = 30 * 60 * 1000;
const PING_EVERY = 60 * 1000;
// Read here rather than from lib/panel/backend, which would pull the panels' code into every page.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const uuid = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID()
  : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16));
export const isUuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

function store(kind: "local" | "session") {
  try { return kind === "local" ? window.localStorage : window.sessionStorage; } catch { return null; }
}

function visitorId(): string {
  const ls = store("local");
  const saved = ls?.getItem(VISITOR_KEY);
  if (isUuid(saved)) return saved;
  const id = uuid();
  try { ls?.setItem(VISITOR_KEY, id); } catch { /* storage full or blocked: counts as a new visitor each time */ }
  return id;
}

/** The current visit; `fresh` is true when this page view starts a new one. */
function session(): { id: string; fresh: boolean } {
  const ss = store("session");
  let id = "", last = 0;
  try { const s = JSON.parse(ss?.getItem(SESSION_KEY) || "null") as { id: string; at: number } | null; if (s && isUuid(s.id)) { id = s.id; last = s.at; } } catch { /* ignore */ }
  const fresh = !id || Date.now() - last > SESSION_IDLE;
  if (fresh) id = uuid();
  touchSession(id);
  return { id, fresh };
}
function touchSession(id: string) {
  try { store("session")?.setItem(SESSION_KEY, JSON.stringify({ id, at: Date.now() })); } catch { /* ignore */ }
}

function device(): "mobile" | "tablet" | "desktop" {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const w = Math.min(window.screen.width, window.screen.height);
  if (!coarse) return "desktop";
  return w >= 600 ? "tablet" : "mobile";
}

/** Host of the page the visitor came from, only when it is another site. */
function referrerHost(): string | null {
  try {
    if (!document.referrer) return null;
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    return host && host !== location.hostname.replace(/^www\./, "") ? host : null;
  } catch { return null; }
}

function rpc(fn: string, body: Record<string, unknown>) {
  // Only the apikey header: it works with both the legacy anon JWT and the new publishable key.
  // keepalive lets the last time report finish after the tab is closed.
  return fetch(`${supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: "POST", keepalive: true,
    headers: { apikey: anonKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => { /* statistics are best-effort */ });
}

/** Google and others open the pages like a visitor when they index them. (Cubot is a phone brand.) */
const isRobot = (agent: string) => /bot\b|crawl|spider|slurp|google-inspectiontool|googleother|lighthouse|headless/i.test(agent.replace(/cubot/gi, ""));

function shouldSkip(path: string): boolean {
  // Not in development either: React runs effects twice there, and local testing is not a visit.
  if (!supabaseUrl || !anonKey || process.env.NODE_ENV !== "production") return true;
  if (/^(\/\w\w)?\/(admin|account)(\/|$)/.test(path)) return true;
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver || isRobot(navigator.userAgent)) return true;
  try { if (window.localStorage.getItem(NO_TRACK_KEY) === "1") return true; } catch { /* ignore */ }
  return false;
}

export default function VisitTracker({ lang }: { lang: string }) {
  const pathname = usePathname() || "/";

  // Runs once per page: a #hash jump keeps the pathname and is not a new view.
  useEffect(() => {
    if (shouldSkip(pathname)) return;

    const viewId = uuid();
    const visitor = visitorId();
    const visit = session();
    void rpc("track_view", {
      p_id: viewId, p_visitor: visitor, p_session: visit.id, p_path: pathname,
      p_referrer: visit.fresh ? referrerHost() : null, p_lang: lang, p_device: device(),
    });

    // Count only the time the page is actually visible.
    let seconds = 0, sent = 0;
    let since = document.visibilityState === "visible" ? Date.now() : 0;
    const total = () => seconds + (since ? (Date.now() - since) / 1000 : 0);
    const report = () => {
      const s = Math.round(total());
      if (s <= sent) return;
      sent = s;
      touchSession(visit.id);
      void rpc("track_time", { p_id: viewId, p_visitor: visitor, p_seconds: s });
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") { if (!since) since = Date.now(); touchSession(visit.id); }
      else { if (since) { seconds += (Date.now() - since) / 1000; since = 0; } report(); }
    };
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") report(); }, PING_EVERY);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", report);

    // The demo sites are plain pages outside this app: log the click that opens one as a view of it.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      let url: URL;
      try { url = new URL(a.href, location.href); } catch { return; }
      if (url.origin !== location.origin || !url.pathname.startsWith("/showcase/")) return;
      touchSession(visit.id);
      void rpc("track_view", { p_id: uuid(), p_visitor: visitor, p_session: visit.id, p_path: url.pathname, p_referrer: null, p_lang: lang, p_device: device() });
    };
    document.addEventListener("click", onClick, true);

    return () => {
      // Leaving for another page of the site: send the time spent on this one.
      if (since) { seconds += (Date.now() - since) / 1000; since = 0; }
      report();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", report);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname, lang]);

  return null;
}
