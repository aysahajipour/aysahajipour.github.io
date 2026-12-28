"use client";

import { useEffect, useRef, useState } from "react";
import { LANG } from "@/i18n/edition";

type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId?: string): void;
  remove(widgetId: string): void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once per page. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT; script.async = true; script.defer = true;
    script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile"));
    script.onerror = () => { loading = null; script.remove(); reject(new Error("turnstile")); };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile ("I am not a robot"). Reports a fresh token through onToken, and "" when it
 * expires or fails. Tokens are single-use: change `round` after each request to get a new one.
 */
export default function Turnstile({ siteKey, round, onToken }: { siteKey: string; round: number; onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const report = useRef(onToken);
  const [failed, setFailed] = useState(false);
  useEffect(() => { report.current = onToken; }, [onToken]);

  useEffect(() => {
    let alive = true;
    loadTurnstile().then(api => {
      if (!alive || !box.current) return;
      widget.current = api.render(box.current, {
        sitekey: siteKey, theme: "dark", language: LANG, action: "auth",
        callback: (token: string) => report.current(token),
        "expired-callback": () => report.current(""),
        "error-callback": () => report.current(""),
      });
    }).catch(() => { if (alive) setFailed(true); });
    return () => {
      alive = false;
      if (widget.current) { try { window.turnstile?.remove(widget.current); } catch { /* already gone */ } widget.current = null; }
    };
  }, [siteKey]);

  // A used token is rejected by the server, so ask for a new one after every request.
  useEffect(() => {
    if (round === 0 || !widget.current) return;
    report.current("");
    try { window.turnstile?.reset(widget.current); } catch { /* ignore */ }
  }, [round]);

  return <div className="p-captcha">
    <div ref={box} />
    {failed && <p className="p-error" role="alert">بارگذاری تأیید «ربات نیستم» انجام نشد. اتصال را بررسی کن و صفحه را دوباره بارگذاری کن.</p>}
  </div>;
}
