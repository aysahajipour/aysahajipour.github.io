"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, Eye, EyeOff, KeyRound, LogIn, MailCheck, RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { panelMode, turnstileSiteKey } from "@/lib/panel/backend";
import { DEMO_ADMIN } from "@/lib/panel/local";
import { looksLikePhone, PanelError, type Backend } from "@/lib/panel/types";
import { clearUrlAuthError, DemoBanner, errorMessage, normalizeDigits, phoneOk, urlAuthError } from "./ui";
import Turnstile from "./Turnstile";

type Mode = "login" | "register" | "forgot";
type Field = "name" | "phone" | "email" | "password";
const RESEND_COOLDOWN = 60;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export default function AuthForm({ api, admin = false, intro, initialMode = "login" }: { api: Backend; admin?: boolean; intro?: React.ReactNode; initialMode?: "login" | "register" }) {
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
    if (byPhone && !phoneOk(normalizeDigits(email.trim()))) return invalid("email", "شماره‌ی موبایل درست نیست؛ مثل 09121234567 بنویس.");
    if (!byPhone && !emailOk(email)) return invalid("email", mode === "login" ? "ایمیل یا شماره‌ی موبایل معتبر وارد کن." : "ایمیل معتبر وارد کن.");
    if (mode !== "forgot" && password.length < 8) return invalid("password", "رمز عبور باید دست‌کم ۸ نویسه باشد.");
    if (mode === "register" && password.trim().toLowerCase() === email.trim().toLowerCase()) return invalid("password", "رمز عبور نباید با ایمیلت یکی باشد؛ رمز دیگری انتخاب کن.");
    if (needsCaptcha()) return;
    setBusy(true);
    try {
      if (mode === "login") await api.signIn(email.trim(), password, token);
      else if (mode === "register") {
        const { needsConfirm } = await api.signUp({ email: email.trim(), password, full_name: name.trim(), phone: normalizeDigits(phone.trim()).replace(/[\s-]/g, ""), captchaToken: token });
        if (needsConfirm) {
          setNotice("لینک تأیید به ایمیلت فرستاده شد. بعد از تأیید، از همین صفحه وارد شو.");
          setResendTo(email.trim()); setCooldown(RESEND_COOLDOWN); setMode("login");
        }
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
    if (!api.resendConfirmation || !resendTo || cooldown > 0) return;
    setError(""); setErrorField(null);
    if (needsCaptcha()) return;
    setBusy(true);
    try {
      await api.resendConfirmation(resendTo, token);
      setNotice(`ایمیل تأیید دوباره به ${resendTo} فرستاده شد. پوشه‌ی اسپم را هم نگاه کن.`);
      setCooldown(RESEND_COOLDOWN);
    } catch (err) { setError(errorMessage(err)); }
    if (turnstileSiteKey) setCaptchaRound(r => r + 1);
    setBusy(false);
  }

  async function google() {
    setBusy(true); setError("");
    try { await api.signInWithGoogle?.(); } catch (err) { setError(errorMessage(err)); setBusy(false); }
  }

  async function demoAdmin() {
    setBusy(true); setError("");
    try { await api.signIn(DEMO_ADMIN.email, DEMO_ADMIN.password); } catch (err) { setError(errorMessage(err)); }
    setBusy(false);
  }

  const titles: Record<Mode, string> = {
    login: admin ? "ورود به پنل مدیریت" : "ورود به حساب",
    register: "ساخت حساب کاربری",
    forgot: "بازیابی رمز عبور",
  };

  return <main id="main-content" className="p-page p-auth-page">
    <header className="p-auth-head"><Link prefetch={false} href="/" className="p-logo p-auth-logo" ><span className="p-logo-mark" aria-hidden="true">&lt;/&gt;</span><span>limestack<b>.dev</b></span><span className="p-sr"> · صفحه‌ی اصلی</span></Link></header>
    <div className="p-auth">
      <aside className="p-auth-side">
        {intro ?? <>
          <small>{admin ? "پنل مدیریت" : "پنل مشتری"}</small>
          <h1>{admin ? <>همه‌ی سفارش‌ها <em>در یک نگاه.</em></> : <>سفارش بده، <em>قدم‌به‌قدم پیگیری کن.</em></>}</h1>
          <ul>
            <li><ShieldCheck size={18} /> ثبت سفارش در چند دقیقه، بدون تماس تلفنی</li>
            <li><ShieldCheck size={18} /> دیدن وضعیت هر سفارش و برآورد زمان و هزینه</li>
            <li><ShieldCheck size={18} /> گفت‌وگوی مستقیم درباره‌ی جزئیات هر پروژه</li>
          </ul>
        </>}
      </aside>
      <form className="p-card p-auth-form" onSubmit={submit} noValidate>
        {mode !== "forgot" && !admin && <div className="p-tabs" role="group" aria-label="ورود یا ثبت‌نام">
          <button type="button" aria-pressed={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => switchMode("login")}><LogIn size={16} /> ورود</button>
          <button type="button" aria-pressed={mode === "register"} className={mode === "register" ? "on" : ""} onClick={() => switchMode("register")}><UserPlus size={16} /> ثبت‌نام</button>
        </div>}
        <h2>{titles[mode]}</h2>
        {mode !== "forgot" && api.signInWithGoogle && <>
          <button type="button" className="p-btn p-btn-google p-btn-block" disabled={busy} onClick={google}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#b794ff" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#ff3d00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4caf50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976d2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            {mode === "register" ? "ثبت‌نام با گوگل" : "ورود با گوگل"}
          </button>
          <div className="p-or"><span>{mode === "login" ? "یا با ایمیل یا شماره" : "یا با ایمیل"}</span></div>
        </>}
        {mode === "register" && <>
          <label className="p-field"><span>نام و نام خانوادگی *</span><input {...fieldProps("name")} value={name} onChange={edit(setName)} autoComplete="name" maxLength={80} required dir="auto" /></label>
          <label className="p-field"><span>شماره موبایل <small>برای ورود با شماره</small></span><input {...fieldProps("phone")} value={phone} onChange={edit(setPhone)} autoComplete="tel" inputMode="tel" dir="ltr" maxLength={30} placeholder="09xxxxxxxxx" /></label>
        </>}
        <label className="p-field"><span>{mode === "login" ? "ایمیل یا شماره‌ی موبایل *" : "ایمیل *"}</span><input {...fieldProps("email")} type={mode === "login" ? "text" : "email"} inputMode={mode === "login" ? "email" : undefined} value={email} onChange={edit(setEmail)} autoComplete={mode === "login" ? "username" : "email"} dir="ltr" maxLength={120} required placeholder={mode === "login" ? "09121234567" : undefined} /></label>
        {mode !== "forgot" && <label className="p-field"><span>رمز عبور *</span>
          <span className="p-pass"><input {...fieldProps("password", mode === "register" ? "auth-pass-help" : undefined)} type={show ? "text" : "password"} value={password} onChange={edit(setPassword)} autoComplete={mode === "register" ? "new-password" : "current-password"} dir="ltr" minLength={8} maxLength={72} required />
            <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
          {mode === "register" && <small className="p-help" id="auth-pass-help">دست‌کم ۸ نویسه، و نه خودِ ایمیلت</small>}
        </label>}
        {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} round={captchaRound} onToken={setCaptchaToken} />}
        {error && <p className="p-error" id="auth-error" role="alert">{error}</p>}
        {notice && <p className="p-notice" role="status"><MailCheck size={17} /> {notice}</p>}
        {resendTo && api.resendConfirmation && mode === "login" && <div className="p-resend">
          <span>ایمیل تأیید نرسید؟</span>
          <button type="button" className="p-link" onClick={() => void resend()} disabled={busy || cooldown > 0}>
            <RefreshCw size={14} /> {cooldown > 0 ? `ارسال دوباره تا ${cooldown.toLocaleString("fa-IR")} ثانیه‌ی دیگر` : "ارسال دوباره‌ی ایمیل تأیید"}
          </button>
        </div>}
        <button type="submit" className="p-btn p-btn-primary p-btn-block" disabled={busy}>
          {busy ? "لطفاً صبر کن…" : mode === "login" ? "ورود" : mode === "register" ? "ساخت حساب" : "ارسال لینک بازیابی"} <ArrowUpLeft size={17} />
        </button>
        {mode === "register" && <p className="p-terms">با ساخت حساب، <Link prefetch={false} href="/terms/">شرایط</Link> و <Link prefetch={false} href="/privacy/">حریم خصوصی</Link> را می‌پذیری.</p>}
        <div className="p-auth-links">
          {mode === "login" && panelMode === "supabase" && <button type="button" onClick={() => switchMode("forgot")}><KeyRound size={15} /> رمز را فراموش کرده‌ای؟</button>}
          {mode === "forgot" && <button type="button" onClick={() => switchMode("login")}>بازگشت به ورود</button>}
          {admin ? <Link prefetch={false} href="/account/">ورود مشتری‌ها</Link> : <Link prefetch={false} href="/">بازگشت به سایت</Link>}
        </div>
        {admin && panelMode === "local" && <button type="button" className="p-btn p-btn-ghost p-btn-block" onClick={demoAdmin} disabled={busy}>ورود سریع با حساب ادمین نمایشی</button>}
        <DemoBanner admin={admin} />
      </form>
    </div>
  </main>;
}
