import { panelEnabled, supabaseUrl } from "./panel/backend";
import { safeDemoPath } from "./safePath";
import { to } from "@/i18n/edition";
import { realPhone } from "./phone";

export { safeDemoPath };

/**
 * Demos (the /demo/ studio and the /showcase/ sites) are for signed-in visitors only.
 * Signed-out visitors see a blurred teaser and a sign-up prompt, then come back to the same demo.
 * The gate is on only when the Supabase panel is configured; in local/demo mode everything stays open.
 *
 * GitHub Pages serves static files, so this is a front-end gate: it stops ordinary visitors,
 * not someone who reads the page source. public/showcase/loader.js guards the published samples.
 */
export const demoGateEnabled = panelEnabled;

/** Where the page to return to after sign-up is kept (localStorage, so it survives the e-mail confirmation tab). */
export const DEMO_RETURN_KEY = "aysa-demo-return";
const RETURN_TTL = 3 * 24 * 3600 * 1000;

/** Key supabase-js keeps the session under: sb-<project ref>-auth-token. */
export const supabaseSessionKey = (() => {
  try { return supabaseUrl ? `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token` : ""; } catch { return ""; }
})();

type Session = { refresh_token?: string; access_token?: string; user?: { user_metadata?: { phone?: unknown } } };
function session(): Session | null {
  try {
    const raw = JSON.parse(localStorage.getItem(supabaseSessionKey) || "null") as Session | null;
    return raw && raw.refresh_token && raw.access_token ? raw : null;
  } catch { return null; }
}

/** Fast, synchronous check (no SDK): is there a stored Supabase session in this browser? */
export const hasDemoSession = (): boolean => !demoGateEnabled || Boolean(session());

/** The sample sites also need a mobile number. Accounts made with Google, or before it was needed, are asked for it once. */
export function canOpenDemos(): boolean {
  if (!demoGateEnabled) return true;
  return realPhone(String(session()?.user?.user_metadata?.phone ?? ""));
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
export const demoSignupHref = (path: string) => to(`/account/?signup=1&next=${encodeURIComponent(path)}`);
