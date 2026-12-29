"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ACCOUNT_READY, ASK_ACCOUNT, type AccountRequest } from "@/lib/askAccount";
import { canOpenDemos, hasDemoSession, rememberDemoReturn, takeDemoReturn } from "@/lib/demoAccess";
import type { AuthCard, PhoneCard } from "./_panel/AuthForm";
import { stylesReady } from "@/lib/stylesReady";
import { useBackClose } from "./useBackClose";
import "./signup-prompt.css";

const KEY = "signup-prompt-closed";
/** Someone has signed in on this device before, so the window opens on "sign in". */
const MEMBER_KEY = "had-account";

type Ready = { Card: typeof AuthCard; Phone: typeof PhoneCard };
let ready: Promise<Ready> | null = null;
/** The form is not part of the page: it loads only for visitors who are signed out. */
function load(): Promise<Ready> {
  ready ??= import("./_panel/AuthForm").then(form => ({ Card: form.AuthCard, Phone: form.PhoneCard }));
  ready.catch(() => { ready = null; });
  return ready;
}

/**
 * The sign-up window. It opens by itself soon after a signed-out visitor arrives (once per visit), and whenever
 * they try to open a sample site (askAccount). Signing in happens right here; a requested sample then opens.
 * Someone who is signed in without a mobile number is asked only for that, and only when a sample is wanted.
 * `wanted` is the sample this page itself is about; `wait` is how long it stays away on arrival, in ms.
 */
export default function SignupPrompt({ wanted, wait = 700 }: { wanted?: AccountRequest; wait?: number }) {
  const [open, setOpen] = useState(false);
  const [parts, setParts] = useState<Ready | null>(null);
  const [request, setRequest] = useState<AccountRequest | null>(null);
  const [member, setMember] = useState(false);
  const [phoneOnly, setPhoneOnly] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const page = useRef(wanted);
  useEffect(() => { page.current = wanted; });
  const before = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (hasDemoSession()) { try { localStorage.setItem(MEMBER_KEY, "1"); } catch { /* storage blocked */ } if (canOpenDemos()) return; }
    let id = 0, gone = false;
    try { setMember(Boolean(localStorage.getItem(MEMBER_KEY))); } catch { /* storage blocked */ }
    const show = (asked: AccountRequest | null) => Promise.all([load(), stylesReady()]).then(([p]) => { if (!gone) { setParts(p); setRequest(asked); setPhoneOnly(hasDemoSession()); setOpen(true); } });
    const onAsk = (e: Event) => {
      if (canOpenDemos()) return;
      e.preventDefault();
      window.clearTimeout(id);
      const asked = (e as CustomEvent<AccountRequest>).detail;
      show(asked).catch(() => { window.location.assign(asked.next); });
    };
    window.addEventListener(ASK_ACCOUNT, onAsk);
    // Coming back to a page the browser kept as it was: the window has done its job.
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setOpen(false); };
    window.addEventListener("pageshow", onShow);
    // Never over the order form or the menu: look again a little later instead.
    const greet = () => {
      const form = document.getElementById("project-brief")?.getBoundingClientRect();
      const busy = window.location.hash === "#project-brief" || (form && form.top < window.innerHeight * .8 && form.bottom > 0)
        || document.documentElement.classList.contains("mm-locked") || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
      if (busy) id = window.setTimeout(greet, 8000); else show(page.current ?? null).catch(() => { /* offline: no window */ });
    };
    let closed = false;
    try { closed = Boolean(sessionStorage.getItem(KEY)); } catch { closed = true; }
    // Signed in, only the number is missing: that is asked when a sample is wanted, not on arrival.
    if (!closed && (page.current || !hasDemoSession())) id = window.setTimeout(greet, wait);
    return () => { gone = true; window.clearTimeout(id); window.removeEventListener(ASK_ACCOUNT, onAsk); window.removeEventListener("pageshow", onShow); };
  }, [wait]);

  useEffect(() => {
    if (!open) return;
    // The larger sign-in client follows at the first touch or a little later, so the window's own pictures come first.
    let asked = false;
    const fetchClient = () => { if (!asked) { asked = true; void import("@/lib/panel/backend").then(m => m.getBackend()).catch(() => { /* asked again on submit */ }); } };
    const later = window.setTimeout(fetchClient, 3500), box = dialog.current;
    box?.addEventListener("pointerdown", fetchClient);
    box?.addEventListener("keydown", fetchClient);
    before.current = document.activeElement as HTMLElement | null;
    // The window itself, not its first field: on a phone that would bring up the keyboard at once.
    dialog.current?.focus({ preventScroll: true });
    const root = document.documentElement;
    root.classList.add("mm-locked");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      const items = [...dialog.current?.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),input") ?? []];
      if (!items.length) return;
      const start = items[0], end = items[items.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === start || at === dialog.current)) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && at === end) { e.preventDefault(); start.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(later); box?.removeEventListener("pointerdown", fetchClient); box?.removeEventListener("keydown", fetchClient); root.classList.remove("mm-locked"); window.removeEventListener("keydown", onKey); before.current?.focus({ preventScroll: true }); };
  }, [open]);
  useBackClose(open, close);

  function close() { setOpen(false); try { sessionStorage.setItem(KEY, "1"); } catch { /* storage blocked */ } }
  function done() {
    try { localStorage.setItem(MEMBER_KEY, "1"); } catch { /* storage blocked */ }
    if (request && !canOpenDemos()) return setPhoneOnly(true);
    // The visitor goes there right now; left in place, it would later pull them out of their own panel.
    takeDemoReturn();
    window.dispatchEvent(new Event(ACCOUNT_READY));
    // replace, so that Back from the sample returns to this page and not to the window over it.
    if (request && request.next !== window.location.pathname + window.location.search) window.location.replace(request.next);
    else window.setTimeout(close, 1100);
  }

  if (!open || !parts) return null;
  const { Card, Phone } = parts;
  const later = <button type="button" onClick={close}>فعلاً فقط سایت را می‌بینم</button>;
  return <div className="sp-backdrop" onPointerDown={e => { if (e.target === e.currentTarget) close(); }}>
    <div ref={dialog} tabIndex={-1} className="sp-dialog p-page" role="dialog" aria-modal="true" aria-labelledby="sp-title">
      <button type="button" className="sp-close" onClick={close} aria-label="بستن"><X size={22} aria-hidden="true"/></button>
      {phoneOnly ? <Phone headingId="sp-title" onDone={done} aside={later}/> : <Card key={request?.next ?? ""} heading="h2" headingId="sp-title" initialMode={member ? "login" : "register"}
        title={request ? member ? `وارد شو تا سایت ${request.name ?? "نمونه"} باز شود` : `عضو شو تا سایت ${request.name ?? "نمونه"} باز شود` : undefined}
        hello={request ? "رایگان است و بعدش همان سایت باز می‌شود." : undefined}
        onStart={() => { if (request) rememberDemoReturn(request.next); }} onDone={done}
        aside={later}/>}
    </div>
  </div>;
}
