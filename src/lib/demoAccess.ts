import { panelEnabled, supabaseUrl } from "./panel/backend";

/**
 * Demos (the /demo/ studio and the /showcase/ sites) are for signed-in visitors only.
 * Signed-out visitors see a blurred teaser and a sign-up prompt, then come back to the same demo.
 * The gate is on only when the Supabase panel is configured; in local/demo mode everything stays open.
 *
 * GitHub Pages serves static files, so this is a front-end gate: it stops ordinary visitors,
 * not someone who reads the page source. public/showcase/base.js has a vanilla copy of hasDemoSession().
 */
export const demoGateEnabled = panelEnabled;

/** Where the page to return to after sign-up is kept (localStorage, so it survives the e-mail confirmation tab). */
export const DEMO_RETURN_KEY = "aysa-demo-return";
const RETURN_TTL = 3 * 24 * 3600 * 1000;

/** Only same-site demo pages may be returned to (no open redirect). */
export function safeDemoPath(value: string | null | undefined): string | null {
  if (!value || value.length > 1500) return null;
  if (!/^\/(demo\/|demo\?|demo$|showcase\/[a-z-]+\/)/.test(value)) return null;
  if (value.includes("//") || value.includes("\\") || /[\u0000-\u001f]/.test(value)) return null;
  return value;
}

/** Key supabase-js keeps the session under: sb-<project ref>-auth-token. */
export const supabaseSessionKey = (() => {
  try { return supabaseUrl ? `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token` : ""; } catch { return ""; }
})();

/** Fast, synchronous check (no SDK): is there a stored Supabase session in this browser? */
export function hasDemoSession(): boolean {
  if (!demoGateEnabled) return true;
  try {
    const raw = JSON.parse(localStorage.getItem(supabaseSessionKey) || "null") as { refresh_token?: string; access_token?: string } | null;
    return Boolean(raw && raw.refresh_token && raw.access_token);
  } catch { return false; }
}

export function rememberDemoReturn(path: string) {
  const safe = safeDemoPath(path);
  if (!safe) return;
  try { localStorage.setItem(DEMO_RETURN_KEY, JSON.stringify({ at: Date.now(), path: safe })); } catch { /* storage blocked */ }
}

/** Reads and clears the page to go back to after sign-in. */
export function takeDemoReturn(): string | null {
  try {
    const raw = JSON.parse(localStorage.getItem(DEMO_RETURN_KEY) || "null") as { at: number; path: string } | null;
    localStorage.removeItem(DEMO_RETURN_KEY);
    if (!raw || Date.now() - raw.at > RETURN_TTL) return null;
    return safeDemoPath(raw.path);
  } catch { return null; }
}

/** Link to the sign-up form that comes back to `path` afterwards. */
export const demoSignupHref = (path: string) => `/account/?signup=1&next=${encodeURIComponent(path)}`;
