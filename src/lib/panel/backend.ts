import { createLocalBackend } from "./local";
import { PanelError, type Backend } from "./types";

/**
 * With NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY set at build
 * time the panels use Supabase (see supabase/schema.sql); otherwise they run in
 * demo mode, with data kept only in the visitor's browser.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") || "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const panelMode: Backend["mode"] = supabaseUrl && supabaseAnonKey ? "supabase" : "local";
/**
 * Cloudflare Turnstile site key (optional). When set at build time, the sign-in, sign-up and
 * password-reset forms show a CAPTCHA and pass its answer to Supabase Auth; enable the same
 * provider under Supabase → Authentication → Attack Protection (see supabase/README.md).
 */
export const turnstileSiteKey = panelMode === "supabase" ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "" : "";

let instance: Promise<Backend> | null = null;

/** Browser-only: one shared client for both panels. The Supabase SDK loads only when configured. */
export function getBackend(): Promise<Backend> {
  if (!instance) {
    instance = panelMode === "supabase"
      ? import("./supabase").then(m => m.createSupabaseBackend(supabaseUrl, supabaseAnonKey, `${window.location.origin}/account/`))
      : Promise.resolve(createLocalBackend());
    // A failed download (weak connection, or a new version of the site) must not be remembered: the next call tries again.
    instance = instance.catch(() => { instance = null; throw new PanelError("اتصال به سرور برقرار نشد. اینترنت را بررسی کن و دوباره تلاش کن."); });
  }
  return instance;
}

/** Hand-off from the demo builder's order form to the panel's new-order form. */
export const ORDER_DRAFT_KEY = "aysa-order-draft";
const DRAFT_TTL = 3 * 24 * 3600 * 1000;

/**
 * Kept in localStorage (not sessionStorage) so the draft survives the email-confirmation
 * link opening in a new tab; it expires after three days.
 */
export function saveOrderDraft(draft: unknown) {
  try { localStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify({ at: Date.now(), draft })); } catch { /* storage blocked */ }
}
export function readOrderDraft<T>(): T | null {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDER_DRAFT_KEY) || "null") as { at: number; draft: T } | null;
    if (!raw || Date.now() - raw.at > DRAFT_TTL) { localStorage.removeItem(ORDER_DRAFT_KEY); return null; }
    return raw.draft;
  } catch { return null; }
}
export function clearOrderDraft() { try { localStorage.removeItem(ORDER_DRAFT_KEY); } catch { /* ignore */ } }

/**
 * Where "order a project" buttons go. In demo mode the panel keeps orders only in
 * the visitor's browser, so they would never reach us: send people to the brief
 * form instead, which opens WhatsApp or email with the order filled in.
 */
export const orderHref = panelMode === "supabase" ? "/account/#new" : "#project-brief";

/**
 * The panel is Persian-only, so visitors on /en/, /fr/ and /ar/ go to the brief form
 * (no sign-up, opens WhatsApp or email) instead of a Persian login wall.
 */
export const orderHrefFor = (lang: string) => lang === "fa" ? orderHref : "#project-brief";
export const panelEnabled = panelMode === "supabase";
