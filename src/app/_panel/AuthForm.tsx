"use client";

import { brandEnd } from "@/lib/brand";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Eye, EyeOff, MailCheck, PencilLine, RefreshCw } from "lucide-react";
import { getBackend, panelMode, turnstileSiteKey } from "@/lib/panel/backend";
import { DEMO_ADMIN } from "@/lib/panel/local";
import { looksLikePhone, PanelError, type Backend } from "@/lib/panel/types";
import LanguageSwitcher from "../LanguageSwitcher";
import Pic from "../Pic";
import { demos, sampleFolder } from "@/lib/demos";
import { cleanPhone, clearUrlAuthError, DemoBanner, errorMessage, normalizeDigits, phoneOk, realPhone, urlAuthError } from "./ui";
import Turnstile from "./Turnstile";
import "./auth.css";
import { LANG, NUMBERS, to } from "@/i18n/edition";

type Mode = "login" | "register" | "forgot";
type Field = "name" | "phone" | "email" | "password";
const RESEND_COOLDOWN = 60;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Three columns of the sample sites, each starting elsewhere so that no site stands next to itself. */
const columns = [0, 3, 6].map(from => Array.from({ length: 6 }, (_, i) => demos[(from + i) % demos.length].slug));

/** What the account opens: the sample sites themselves, drifting slowly behind the form. */
function SiteWall({ admin }: { admin: boolean }) {
  return <div className="au-wall">
    <div className="au-sites" aria-hidden="true">{columns.map((slugs, k) => <div key={k}>{slugs.map(slug => <Pic key={slug} src={`/demos/wall/${sampleFolder(slug)}-site.webp`} srcSet={`/demos/wall/${sampleFolder(slug)}-site-s.webp 360w, /demos/wall/${sampleFolder(slug)}-site.webp 640w`} sizes="(max-width:820px) 120px, 330px" alt="" width={640} height={400} decoding="async" />)}</div>)}</div>
    <p>{admin ? "سفارش‌ها، پیام‌ها و آمار سایت" : "۱۰ سایت نمونه، آماده‌ی گشتن"}</p>
  </div>;
}

const PHONE_WRONG = "شماره‌ی موبایلت را کامل بنویس؛ مثل 09121234567.";
const PHONE_SAMPLE = LANG === "fa" ? "0912 123 4567" : "+44 7700 900123";

/** Never ticked beforehand: only people who tick it themselves may get text messages with offers. */
function SmsConsent({ on, set }: { on: boolean; set: (on: boolean) => void }) {
  return <label className="au-check"><input type="checkbox" checked={on} onChange={e => set(e.target.checked)} /><span>اجازه می‌دهم برایم پیامک بفرستید <small>اگر خواستی؛ هر وقت بگویی قطع می‌شود</small></span></label>;
}

/** 0 to 3: how hard the password would be to guess, by length and by the kinds of characters in it. */
function strength(password: string) {
  if (password.length < 8) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter(k => k.test(password)).length;
  return Math.min(3, 1 + Number(password.length >= 11) + Number(kinds >= 3));
}
const strengthText = ["دست‌کم ۸ حرف، و نه خودِ ایمیلت", "قبول است، ولی بلندتر بهتر است", "رمز خوبی است", "رمزت محکم است"];

export type AuthCardProps = {
  /** Missing while its code is still on the way; the form can be read and filled in already. */
  api?: Backend | null; admin?: boolean; initialMode?: "login" | "register";
  /** The heading and the line under it, when the visitor came here for something particular. */
  title?: string; hello?: string;
  heading?: "h1" | "h2"; headingId?: string;
  /** Called just before the visitor is signed in or up (by any way, Google included). */
  onStart?: () => void;
  /** Called once signed in; the pages notice by themselves. */
  onDone?: () => void;
  /** The last line of the card: where to go instead. */
  aside?: ReactNode;
};

/** The whole sign-in page: the form on one side, the wall of sample sites on the other. */
export default function AuthForm({ admin = false, phoneOnly, ...card }: Omit<AuthCardProps, "heading" | "headingId" | "aside" | "onStart" | "onDone"> & {
  /** Signed in already: ask only for the mobile number, then call this. */
  phoneOnly?: { onDone: () => void; onSkip: () => void };
}) {
  return <main id="main-content" className="p-page au-page">
    <header className="au-head"><Link prefetch={false} href={to("/")} className="p-logo au-logo"><span className="p-logo-mark" aria-hidden="true">&lt;/&gt;</span><span>limestack<b>{brandEnd}</b></span><span className="p-sr"> · صفحه‌ی اصلی</span></Link><LanguageSwitcher lang={LANG} label="زبان سایت"/></header>
    {phoneOnly ? <PhoneCard heading="h1" onDone={phoneOnly.onDone} aside={<button type="button" onClick={phoneOnly.onSkip}>فعلاً به پنلم بروم</button>} /> : <AuthCard {...card} admin={admin} heading="h1" aside={admin ? <Link prefetch={false} href={to("/account/")}>ورود مشتری‌ها</Link> : <Link prefetch={false} href={to("/")}>بازگشت به سایت</Link>} />}
  </main>;
}

/** For people who are signed in but left no mobile number (Google, or an account from before it was needed): one short question. */
export function PhoneCard({ title, heading: Heading = "h2", headingId, onDone, aside }: Pick<AuthCardProps, "title" | "heading" | "headingId" | "onDone" | "aside">) {
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState(false);
  // Until the profile has been read: the number may already be there, and then there is nothing to ask.
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [wrong, setWrong] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const finish = useRef(onDone);
  useEffect(() => { finish.current = onDone; });

  useEffect(() => {
    let gone = false;
    void (async () => {
      try {
        const api = await getBackend(), known = (await api.getProfile())?.phone ?? "";
        if (gone) return;
        if (realPhone(known)) { await api.updateProfile({ phone: cleanPhone(known) }); if (!gone) finish.current?.(); return; }
      } catch { /* the form itself says so when it is sent */ }
      if (!gone) setBusy(false);
    })();
    return () => { gone = true; };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setWrong(false);
    if (!realPhone(phone)) { setError(PHONE_WRONG); setWrong(true); input.current?.focus(); return; }
    setBusy(true);
    try { await (await getBackend()).updateProfile({ phone: cleanPhone(phone), sms_ok: sms }); onDone?.(); }
    catch (err) { setError(errorMessage(err)); setBusy(false); }
  }

  return <div className="au-card">
    <form className="au-form" onSubmit={submit} noValidate>
      <div className="au-inner">
        <div className="au-top"><Heading id={headingId} className="au-title">{title ?? "فقط شماره‌ی موبایلت مانده"}</Heading><p>یک بار می‌نویسی و همه‌ی نمونه‌ها باز می‌شوند.</p></div>
        <div className="au-field"><label htmlFor="ask-phone">شماره‌ی موبایل</label><span className="au-input"><input id="ask-phone" ref={input} type="tel" value={phone} onChange={e => { setPhone(e.target.value); setError(""); setWrong(false); }} autoComplete="tel" inputMode="tel" dir="ltr" maxLength={30} required placeholder={PHONE_SAMPLE} aria-invalid={wrong || undefined} aria-describedby={wrong ? "ask-phone-error" : undefined} /></span>
          {wrong && <small className="au-wrong" id="ask-phone-error" role="alert">{error}</small>}</div>
        <SmsConsent on={sms} set={setSms} />
        {error && !wrong && <p className="p-error" role="alert">{error}</p>}
        <button type="submit" className="p-btn p-btn-primary au-submit" disabled={busy}>{busy ? "یک لحظه…" : "باز کردن نمونه‌ها"}</button>
        <p className="au-terms">شماره‌ات طبق <Link prefetch={false} href={to("/privacy/")}>حریم خصوصی</Link> نزد خودم می‌ماند.</p>
        <div className="au-links">{aside}</div>
      </div>
    </form>
    <SiteWall admin={false} />
  </div>;
}

/** Sign in, sign up or ask for a new password. Signing up takes two short steps: the address, then name and password. */
export function AuthCard({ api: given, admin = false, title, hello, heading: Heading = "h2", headingId, initialMode = "login", onStart, onDone, aside }: AuthCardProps) {
  const canGoogle = given ? Boolean(given.signInWithGoogle) : panelMode === "supabase";
  const [mode, setMode] = useState<Mode>(initialMode);
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState(false);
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

  // Only once Supabase has read the address: cleared earlier, its ?code= is lost and a sign-in with Google, an e-mail
  // confirmation or a password link goes nowhere.
  useEffect(() => {
    let gone = false;
    void getBackend().then(b => b.getProfile()).catch(() => null).then(signedIn => {
      const e = gone || signedIn ? "" : urlAuthError();
      if (e) { setError(e); clearUrlAuthError(); }
    });
    return () => { gone = true; };
  }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  // The next step begins in its first field.
  const nameField = refs.name;
  useEffect(() => { if (step === 2) nameField.current?.focus(); }, [step, nameField]);

  /** Shows the error next to the field that caused it and moves focus there. */
  function invalid(field: Field, text: string) {
    setError(text); setErrorField(field);
    refs[field].current?.focus();
  }
  /** The message under its own field; a message about no single field stands above the button. */
  const fieldError = (field: Field) => errorField === field && error ? <small className="au-wrong" id="auth-error" role="alert">{error}</small> : null;
  const fieldProps = (field: Field, help?: string) => ({
    ref: refs[field],
    "aria-invalid": errorField === field ? true : undefined,
    "aria-describedby": [errorField === field ? "auth-error" : "", help ?? ""].filter(Boolean).join(" ") || undefined,
  });
  // The pressed button leaves with the old form. Focus goes on to the new one, but not into a field: on a phone that
  // would bring up the keyboard. A field that already asked for it (step two, an error) keeps it.
  const top = useRef<HTMLDivElement>(null);
  const shown = useRef(`${mode}${step}`);
  useEffect(() => {
    if (shown.current === `${mode}${step}`) return;
    shown.current = `${mode}${step}`;
    if (document.activeElement === document.body) top.current?.focus({ preventScroll: true });
  }, [mode, step]);
  function switchMode(next: Mode) { setMode(next); setStep(1); setError(""); setErrorField(null); setNotice(""); }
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
    if (mode === "register" && step === 1) {
      if (!emailOk(email)) return invalid("email", "ایمیل معتبر وارد کن.");
      setStep(2);
      return;
    }
    if (mode === "register" && name.trim().length < 2) return invalid("name", "نامت را بنویس (دست‌کم ۲ حرف).");
    if (mode === "register" && !realPhone(phone)) return invalid("phone", PHONE_WRONG);
    const byPhone = mode === "login" && looksLikePhone(email);
    if (byPhone && admin) return invalid("email", "پنل مدیریت برای امنیت با شماره باز نمی‌شود؛ ایمیلت را بنویس یا با گوگل وارد شو.");
    if (byPhone && !phoneOk(normalizeDigits(email.trim()))) return invalid("email", "شماره‌ی موبایل درست نیست؛ مثل 09121234567 بنویس.");
    if (!byPhone && !emailOk(email)) return invalid("email", mode === "login" && !admin ? "ایمیل یا شماره‌ی موبایل معتبر وارد کن." : "ایمیل معتبر وارد کن.");
    if (mode !== "forgot" && password.length < 8) return invalid("password", "رمز عبور باید دست‌کم ۸ حرف باشد.");
    if (mode === "register" && password.trim().toLowerCase() === email.trim().toLowerCase()) return invalid("password", "رمز عبور نباید با ایمیلت یکی باشد؛ رمز دیگری انتخاب کن.");
    if (needsCaptcha()) return;
    setBusy(true);
    if (mode !== "forgot") onStart?.();
    try {
      const api = await getBackend();
      if (mode === "login") { await api.signIn(email.trim(), password, token); setDone(true); onDone?.(); }
      else if (mode === "register") {
        const { needsConfirm } = await api.signUp({ email: email.trim(), password, full_name: name.trim(), phone: cleanPhone(phone), sms_ok: sms, captchaToken: token });
        if (needsConfirm) {
          setNotice("لینک تأیید به ایمیلت فرستاده شد. بعد از تأیید، از همین صفحه وارد شو.");
          setResendTo(email.trim()); setCooldown(RESEND_COOLDOWN); setMode("login"); setStep(1);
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
    register: "عضو شو و همه را باز کن",
    forgot: "رمز تازه بگیر",
  };
  const level = strength(password);
  const second = mode === "register" && step === 2;
  const lead = mode === "forgot" ? "ایمیلت را بنویس تا لینک رمز تازه را بفرستم." : second ? "" : hello ?? (mode === "register" ? "رایگان است و کمتر از یک دقیقه طول می‌کشد." : "");
  const byEmailOnly = admin || mode !== "login";

  return <div className="au-card">
    <form className="au-form" onSubmit={submit} noValidate>
      <div className="au-inner" key={`${mode}${step}`}>
        <div className="au-top" ref={top} tabIndex={-1} style={{ outline: "none" }}>
          <Heading id={headingId} className="au-title">{mode === "forgot" ? titles.forgot : second ? "فقط یک قدم مانده" : title ?? titles[mode]}</Heading>
          {lead && <p>{lead}</p>}
        </div>
        {mode !== "forgot" && !second && canGoogle && <>
          <button type="button" className="au-google" disabled={busy} onClick={google}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#ffc107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#ff3d00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4caf50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976d2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            ادامه با گوگل
          </button>
          <div className="au-or"><span>یا</span></div>
        </>}
        {second
          ? <div className="au-chip"><input type="email" value={email} readOnly tabIndex={-1} autoComplete="username" aria-label="ایمیل" dir="ltr" /><button type="button" onClick={() => { setStep(1); setError(""); setErrorField(null); }}><PencilLine size={16} aria-hidden="true" /> تغییر</button></div>
          : <div className="au-field"><label htmlFor="auth-email">{byEmailOnly ? "ایمیل" : "ایمیل یا شماره‌ی موبایل"}</label>
            <span className="au-input"><input id="auth-email" {...fieldProps("email", admin && mode === "login" ? "auth-admin-help" : undefined)} type={byEmailOnly ? "email" : "text"} inputMode="email" value={email} onChange={edit(setEmail)} autoComplete={mode === "login" ? "username" : "email"} autoCapitalize="none" spellCheck={false} dir="ltr" maxLength={120} required placeholder="name@gmail.com" /></span>
            {fieldError("email")}
            {admin && mode === "login" && <small id="auth-admin-help">برای امنیت، این پنل با شماره‌ی موبایل باز نمی‌شود.</small>}
          </div>}
        {second && <>
          <div className="au-field"><label htmlFor="auth-name">نام</label><span className="au-input"><input id="auth-name" {...fieldProps("name")} value={name} onChange={edit(setName)} autoComplete="name" maxLength={80} required dir="auto" /></span>{fieldError("name")}</div>
          <div className="au-field"><label htmlFor="auth-phone">شماره‌ی موبایل</label><span className="au-input"><input id="auth-phone" {...fieldProps("phone")} type="tel" value={phone} onChange={edit(setPhone)} autoComplete="tel" inputMode="tel" dir="ltr" maxLength={30} required placeholder={PHONE_SAMPLE} /></span>{fieldError("phone")}</div>
        </>}
        {(mode === "login" || second) && <div className="au-field"><label htmlFor="auth-pass">رمز عبور</label>
          <span className="au-input"><input id="auth-pass" {...fieldProps("password", second ? "auth-pass-help" : undefined)} type={show ? "text" : "password"} value={password} onChange={edit(setPassword)} autoComplete={second ? "new-password" : "current-password"} dir="ltr" minLength={8} maxLength={72} required />
            <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></span>
          {fieldError("password")}
          {second && <small className="au-strength" id="auth-pass-help" data-level={level}><i /><i /><i /><span>{strengthText[level]}</span></small>}
          {mode === "login" && panelMode === "supabase" && <button type="button" className="au-forgot" onClick={() => switchMode("forgot")}>رمز را فراموش کرده‌ای؟</button>}
        </div>}
        {second && <SmsConsent on={sms} set={setSms} />}
        {turnstileSiteKey && !(mode === "register" && step === 1) && <Turnstile siteKey={turnstileSiteKey} round={captchaRound} onToken={setCaptchaToken} />}
        {error && !errorField && <p className="p-error" id="auth-error" role="alert">{error}</p>}
        {notice && <p className="p-notice" role="status"><MailCheck size={17} /> {notice}</p>}
        {resendTo && mode === "login" && <div className="p-resend">
          <span>ایمیل تأیید نرسید؟</span>
          <button type="button" className="p-link" onClick={() => void resend()} disabled={busy || cooldown > 0}>
            <RefreshCw size={14} /> {cooldown > 0 ? `ارسال دوباره تا ${cooldown.toLocaleString(NUMBERS)} ثانیه‌ی دیگر` : "ارسال دوباره‌ی ایمیل تأیید"}
          </button>
        </div>}
        <button type="submit" className="p-btn p-btn-primary au-submit" disabled={busy || done}>
          {done ? "خوش آمدی!" : busy ? "یک لحظه…" : mode === "login" ? "ورود" : second ? "ساخت حساب رایگان" : mode === "register" ? "ادامه" : "ارسال لینک"}
        </button>
        {second && <p className="au-terms">با ساخت حساب، <Link prefetch={false} href={to("/terms/")}>شرایط</Link> و <Link prefetch={false} href={to("/privacy/")}>حریم خصوصی</Link> را می‌پذیری.</p>}
        <div className="au-links">
          {!admin && !second && mode !== "forgot" && <p>{mode === "register" ? "حساب داری؟" : "حساب نداری؟"} <button type="button" className="au-switch" onClick={() => switchMode(mode === "register" ? "login" : "register")}>{mode === "register" ? "وارد شو" : "رایگان عضو شو"}</button></p>}
          {mode === "forgot" && <button type="button" onClick={() => switchMode("login")}>بازگشت به ورود</button>}
          {aside}
        </div>
        {admin && panelMode === "local" && <button type="button" className="p-btn p-btn-ghost p-btn-block" onClick={demoAdmin} disabled={busy}>ورود سریع با حساب ادمین نمایشی</button>}
        <DemoBanner admin={admin} />
      </div>
    </form>
    <SiteWall admin={admin} />
  </div>;
}
