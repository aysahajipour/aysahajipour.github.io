"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpLeft, AtSign, Eye, EyeOff, KeyRound, LockKeyhole, MailCheck, RefreshCw, Smartphone, UserRound } from "lucide-react";
import { getBackend, panelMode, turnstileSiteKey } from "@/lib/panel/backend";
import { DEMO_ADMIN } from "@/lib/panel/local";
import { looksLikePhone, PanelError, type Backend } from "@/lib/panel/types";
import ToonArt from "../ToonArt";
import { DemoFace } from "../DemoCover";
import { clearUrlAuthError, DemoBanner, errorMessage, normalizeDigits, phoneOk, urlAuthError } from "./ui";
import Turnstile from "./Turnstile";
import "./auth.css";

type Mode = "login" | "register" | "forgot";
type Field = "name" | "phone" | "email" | "password";
const RESEND_COOLDOWN = 60;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

const faces = ["clinic", "restaurant", "beauty", "fitness", "shop"];

/** 0 to 3: how hard the password would be to guess, by length and by the kinds of characters in it. */
function strength(password: string) {
  if (password.length < 8) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter(k => k.test(password)).length;
  return Math.min(3, 1 + Number(password.length >= 11) + Number(kinds >= 3));
}
const strengthText = ["دست‌کم ۸ نویسه، و نه خودِ ایمیلت", "قبول است، ولی بلندتر بهتر است", "رمز خوبی است", "رمزت محکم است"];

export type AuthCardProps = {
  /** Missing while its code is still on the way; the form can be read and filled in already. */
  api?: Backend | null; admin?: boolean; initialMode?: "login" | "register";
  /** The heading and the character's first words, when the visitor came here for something particular. */
  title?: string; hello?: string;
  heading?: "h1" | "h2"; headingId?: string;
  /** Called just before the visitor is signed in or up (by any way, Google included). */
  onStart?: () => void;
  /** Called once signed in; the pages notice by themselves. */
  onDone?: () => void;
  /** The last line of the card: where to go instead. */
  aside?: ReactNode;
};

/** The whole sign-in page: the logo and the card. */
export default function AuthForm({ admin = false, ...card }: Omit<AuthCardProps, "heading" | "headingId" | "aside" | "onStart" | "onDone">) {
  return <main id="main-content" className="p-page au-page">
    <header className="au-head"><Link prefetch={false} href="/" className="p-logo au-logo"><span className="p-logo-mark" aria-hidden="true">&lt;/&gt;</span><span>limestack<b>.dev</b></span><span className="p-sr"> · صفحه‌ی اصلی</span></Link></header>
    <AuthCard {...card} admin={admin} heading="h1" aside={admin ? <Link prefetch={false} href="/account/">ورود مشتری‌ها</Link> : <Link prefetch={false} href="/">بازگشت به سایت</Link>} />
  </main>;
}

/** Sign in, sign up or ask for a new password. A character next to the form greets the visitor and answers what they type. */
export function AuthCard({ api: given, admin = false, title, hello, heading: Heading = "h2", headingId, initialMode = "login", onStart, onDone, aside }: AuthCardProps) {
  const canGoogle = given ? Boolean(given.signInWithGoogle) : panelMode === "supabase";
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<Field | null>(null);
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(false);
  // Address that may need its confirmation email again, and seconds until it can be re-sent.
  const [resendTo, setResendTo] = useState("");
  const [cooldown, setCooldown] = useState(0);
  // CAPTCHA answer (only when a Turnstile key is configured); `captchaRound` asks for a fresh one.
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaRound, setCaptchaRound] = useState(0);
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null), password: useRef<HTMLInputElement>(null) };

  useEffect(() => { const e = urlAuthError(); if (e) { setError(e); clearUrlAuthError(); } }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  /** Shows the error next to the field that caused it and moves focus there. */
  function invalid(field: Field, text: string) {
    setError(text); setErrorField(field);
    refs[field].current?.focus();
  }
  const fieldProps = (field: Field, help?: string) => ({
    ref: refs[field],
    "aria-invalid": errorField === field ? true : undefined,
    "aria-describedby": [errorField === field ? "auth-error" : "", help ?? ""].filter(Boolean).join(" ") || undefined,
  });
  function switchMode(next: Mode) { setMode(next); setError(""); setErrorField(null); setNotice(""); }
  /** Typing again clears the last error, so it never points at a field that was already fixed. */
  const edit = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    if (error) { setError(""); setErrorField(null); }
  };
  /** True (and an error is shown) when a CAPTCHA is configured but not answered yet. */
  function needsCaptcha() {
    if (!turnstileSiteKey || captchaToken) return false;
    setError("اول تیک «ربات نیستم» را بزن، بعد دوباره امتحان کن."); setErrorField(null);
    return true;
  }
  const token = turnstileSiteKey ? captchaToken || undefined : undefined;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setErrorField(null); setNotice("");
    if (mode === "register" && name.trim().length < 2) return invalid("name", "نامت را بنویس (دست‌کم ۲ نویسه).");
    if (mode === "register" && !phoneOk(normalizeDigits(phone.trim()))) return invalid("phone", "شماره‌ی موبایل درست نیست؛ مثل 09121234567 بنویس یا خالی بگذار.");
    const byPhone = mode === "login" && looksLikePhone(email);
    if (byPhone && admin) return invalid("email", "پنل مدیریت برای امنیت با شماره باز نمی‌شود؛ ایمیلت را بنویس یا با گوگل وارد شو.");
    if (byPhone && !phoneOk(normalizeDigits(email.trim()))) return invalid("email", "شماره‌ی موبایل درست نیست؛ مثل 09121234567 بنویس.");
    if (!byPhone && !emailOk(email)) return invalid("email", mode === "login" && !admin ? "ایمیل یا شماره‌ی موبایل معتبر وارد کن." : "ایمیل معتبر وارد کن.");
    if (mode !== "forgot" && password.length < 8) return invalid("password", "رمز عبور باید دست‌کم ۸ نویسه باشد.");
    if (mode === "register" && password.trim().toLowerCase() === email.trim().toLowerCase()) return invalid("password", "رمز عبور نباید با ایمیلت یکی باشد؛ رمز دیگری انتخاب کن.");
    if (needsCaptcha()) return;
    setBusy(true);
    if (mode !== "forgot") onStart?.();
    try {
      const api = await getBackend();
      if (mode === "login") { await api.signIn(email.trim(), password, token); setDone(true); onDone?.(); }
      else if (mode === "register") {
        const { needsConfirm } = await api.signUp({ email: email.trim(), password, full_name: name.trim(), phone: normalizeDigits(phone.trim()).replace(/[\s-]/g, ""), captchaToken: token });
        if (needsConfirm) {
          setNotice("لینک تأیید به ایمیلت فرستاده شد. بعد از تأیید، از همین صفحه وارد شو.");
          setResendTo(email.trim()); setCooldown(RESEND_COOLDOWN); setMode("login");
        } else { setDone(true); onDone?.(); }
      } else {
        await api.requestPasswordReset(email.trim(), token);
        setNotice("اگر این ایمیل ثبت شده باشد، لینک بازیابی رمز برایش فرستاده شد.");
      }
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof PanelError && err.code === "email_not_confirmed") {
        // Signed in with a phone number: the address is not known here, so ask for it instead.
        if (emailOk(email)) setResendTo(email.trim());
        else setError("ایمیلت هنوز تأیید نشده است. لینک تأیید را در صندوق ایمیل بزن، یا این‌جا به‌جای شماره ایمیلت را بنویس تا لینک را دوباره بفرستم.");
      }
    }
    if (turnstileSiteKey) setCaptchaRound(r => r + 1);
    setBusy(false);
  }

  async function resend() {
    if (!resendTo || cooldown > 0) return;
    setError(""); setErrorField(null);
    if (needsCaptcha()) return;
    setBusy(true);
    try {
      await (await getBackend()).resendConfirmation?.(resendTo, token);
      setNotice(`ایمیل تأیید دوباره به ${resendTo} فرستاده شد. پوشه‌ی اسپم را هم نگاه کن.`);
      setCooldown(RESEND_COOLDOWN);
    } catch (err) { setError(errorMessage(err)); }
    if (turnstileSiteKey) setCaptchaRound(r => r + 1);
    setBusy(false);
  }

  async function google() {
    setBusy(true); setError(""); onStart?.();
    try { await (await getBackend()).signInWithGoogle?.(); } catch (err) { setError(errorMessage(err)); setBusy(false); }
  }

  async function demoAdmin() {
    setBusy(true); setError("");
    try { await (await getBackend()).signIn(DEMO_ADMIN.email, DEMO_ADMIN.password); } catch (err) { setError(errorMessage(err)); }
    setBusy(false);
  }

  const titles: Record<Mode, string> = {
    login: admin ? "ورود به پنل مدیریت" : "خوش برگشتی",
    register: "رایگان عضو شو",
    forgot: "رمزت را عوض کن",
  };
  const first = name.trim().split(/\s+/)[0];
  const level = strength(password);
  /** What the character says, following what the visitor is doing. */
  const line = done ? "تمام شد، خوش آمدی!"
    : error ? "یک چیز کوچک مانده؛ همان‌جا برایت نوشتم."
    : notice ? "یک ایمیل برایت فرستادم. صندوقت را ببین."
    : mode === "forgot" ? "نگران نباش، لینک رمز تازه را برایت می‌فرستم."
    : admin ? "سلام! سفارش‌ها و پیام‌های تازه منتظرت هستند."
    : mode === "register" && first.length >= 2 ? (level === 3 ? `عالی شد ${first}! دکمه را بزن.` : `سلام ${first}! خوشحالم که آمدی.`)
    : hello ?? (mode === "register" ? "سلام! عضو شو تا همه‌ی سایت‌های نمونه برایت باز شوند." : "سلام! همه‌چیز همان‌جا منتظرت است.");
  const byEmailOnly = admin || mode !== "login";

  return <div className={`au-card${admin ? " au-admin" : ""}`}>
    <div className="au-scene">
      <p className="au-says" key={line}>{line}</p>
      <div className="au-who"><ToonArt name={admin ? "coder" : "robot"} sizes="(max-width:820px) 150px, 330px" /></div>
      {!admin && <div className="au-crew"><span>{faces.map(f => <DemoFace key={f} slug={f} />)}</span><p>۱۰ سایت نمونه، کامل و قابل گشتن</p></div>}
    </div>
    <form className="au-form" onSubmit={submit} noValidate>
      <Heading id={headingId} className="au-title">{mode === "forgot" ? titles.forgot : title ?? titles[mode]}</Heading>
      {mode !== "forgot" && !admin && <div className={`au-tabs is-${mode}`} role="group" aria-label="ورود یا ثبت‌نام">
        <button type="button" aria-pressed={mode === "register"} onClick={() => switchMode("register")}>ثبت‌نام</button>
        <button type="button" aria-pressed={mode === "login"} onClick={() => switchMode("login")}>ورود</button>
      </div>}
      {mode !== "forgot" && canGoogle && <>
        <button type="button" className="au-google" disabled={busy} onClick={google}>
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#ffc107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#ff3d00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4caf50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976d2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          {mode === "register" ? "ثبت‌نام با گوگل" : "ورود با گوگل"}
        </button>
        <div className="au-or"><span>{byEmailOnly ? "یا با ایمیل" : "یا با ایمیل یا شماره"}</span></div>
      </>}
      {mode === "register" && <div className="au-pair">
        <label className="au-field"><span>نامت</span><span className="au-input"><UserRound size={19} aria-hidden="true" /><input {...fieldProps("name")} value={name} onChange={edit(setName)} autoComplete="name" maxLength={80} required dir="auto" placeholder="مثلاً سارا احمدی" /></span></label>
        <label className="au-field"><span>موبایل <small>اگر خواستی</small></span><span className="au-input"><Smartphone size={19} aria-hidden="true" /><input {...fieldProps("phone")} type="tel" value={phone} onChange={edit(setPhone)} autoComplete="tel" inputMode="tel" dir="ltr" maxLength={30} placeholder="0912 123 4567" /></span></label>
      </div>}
      <label className="au-field"><span>{byEmailOnly ? "ایمیل" : "ایمیل یا شماره‌ی موبایل"}</span><span className="au-input"><AtSign size={19} aria-hidden="true" /><input {...fieldProps("email", admin && mode === "login" ? "auth-admin-help" : undefined)} type={byEmailOnly ? "email" : "text"} inputMode="email" value={email} onChange={edit(setEmail)} autoComplete={mode === "login" ? "username" : "email"} autoCapitalize="none" spellCheck={false} dir="ltr" maxLength={120} required placeholder="name@gmail.com" /></span>
        {admin && mode === "login" && <small className="au-help" id="auth-admin-help">برای امنیت، این پنل با شماره‌ی موبایل باز نمی‌شود.</small>}
      </label>
      {mode !== "forgot" && <div className="au-field"><label htmlFor="auth-pass">رمز عبور</label>
        <span className="au-input"><LockKeyhole size={19} aria-hidden="true" /><input id="auth-pass" {...fieldProps("password", mode === "register" ? "auth-pass-help" : undefined)} type={show ? "text" : "password"} value={password} onChange={edit(setPassword)} autoComplete={mode === "register" ? "new-password" : "current-password"} dir="ltr" minLength={8} maxLength={72} required />
          <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}>{show ? <EyeOff size={19} /> : <Eye size={19} />}</button></span>
        {mode === "register" && <small className="au-help au-strength" id="auth-pass-help" data-level={level}><i /><i /><i /><span>{strengthText[level]}</span></small>}
      </div>}
      {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} round={captchaRound} onToken={setCaptchaToken} />}
      {error && <p className="p-error" id="auth-error" role="alert">{error}</p>}
      {notice && <p className="p-notice" role="status"><MailCheck size={17} /> {notice}</p>}
      {resendTo && mode === "login" && <div className="p-resend">
        <span>ایمیل تأیید نرسید؟</span>
        <button type="button" className="p-link" onClick={() => void resend()} disabled={busy || cooldown > 0}>
          <RefreshCw size={14} /> {cooldown > 0 ? `ارسال دوباره تا ${cooldown.toLocaleString("fa-IR")} ثانیه‌ی دیگر` : "ارسال دوباره‌ی ایمیل تأیید"}
        </button>
      </div>}
      <button type="submit" className="p-btn p-btn-primary au-submit" disabled={busy || done}>
        {busy || done ? "یک لحظه…" : mode === "login" ? "ورود" : mode === "register" ? "ساخت حساب رایگان" : "ارسال لینک بازیابی"} <ArrowUpLeft size={19} aria-hidden="true" />
      </button>
      {mode === "register" && <p className="au-terms">با ساخت حساب، <Link prefetch={false} href="/terms/">شرایط</Link> و <Link prefetch={false} href="/privacy/">حریم خصوصی</Link> را می‌پذیری.</p>}
      <div className="au-links">
        {mode === "login" && panelMode === "supabase" && <button type="button" onClick={() => switchMode("forgot")}><KeyRound size={16} aria-hidden="true" /> رمز را فراموش کرده‌ای؟</button>}
        {mode === "forgot" && <button type="button" onClick={() => switchMode("login")}>بازگشت به ورود</button>}
        {aside}
      </div>
      {admin && panelMode === "local" && <button type="button" className="p-btn p-btn-ghost p-btn-block" onClick={demoAdmin} disabled={busy}>ورود سریع با حساب ادمین نمایشی</button>}
      <DemoBanner admin={admin} />
    </form>
  </div>;
}
