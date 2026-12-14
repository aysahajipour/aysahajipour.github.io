"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, Eye, EyeOff, KeyRound, LogIn, MailCheck, ShieldCheck, UserPlus } from "lucide-react";
import { panelMode } from "@/lib/panel/backend";
import { DEMO_ADMIN } from "@/lib/panel/local";
import type { Backend } from "@/lib/panel/types";
import { DemoBanner, errorMessage } from "./ui";

type Mode = "login" | "register" | "forgot";
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export default function AuthForm({ api, admin = false, intro }: { api: Backend; admin?: boolean; intro?: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setNotice("");
    if (!emailOk(email)) return setError("ایمیل معتبر وارد کن.");
    if (mode !== "forgot" && password.length < 8) return setError("رمز عبور باید دست‌کم ۸ نویسه باشد.");
    if (mode === "register" && name.trim().length < 2) return setError("نامت را بنویس.");
    setBusy(true);
    try {
      if (mode === "login") await api.signIn(email.trim(), password);
      else if (mode === "register") {
        const { needsConfirm } = await api.signUp({ email: email.trim(), password, full_name: name.trim(), phone: phone.trim() });
        if (needsConfirm) { setNotice("لینک تأیید به ایمیلت فرستاده شد. بعد از تأیید، از همین صفحه وارد شو."); setMode("login"); }
      } else {
        await api.requestPasswordReset(email.trim());
        setNotice("اگر این ایمیل ثبت شده باشد، لینک بازیابی رمز برایش فرستاده شد.");
      }
    } catch (err) { setError(errorMessage(err)); }
    setBusy(false);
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

  return <div className="p-page p-auth-page">
    <Link href="/" className="p-logo p-auth-logo" aria-label="صفحه اصلی"><span className="p-logo-mark">A<span>✳</span></span><span>AYSA<br />HAJIPOUR</span></Link>
    <div className="p-auth">
      <aside className="p-auth-side">
        {intro ?? <>
          <small>{admin ? "ADMIN / CONTROL ROOM" : "CLIENT AREA"}</small>
          <h1>{admin ? <>همهٔ سفارش‌ها <em>در یک نگاه.</em></> : <>سفارش بده، <em>قدم‌به‌قدم پیگیری کن.</em></>}</h1>
          <ul>
            <li><ShieldCheck size={18} /> ثبت سفارش در چند دقیقه، بدون تماس تلفنی</li>
            <li><ShieldCheck size={18} /> دیدن وضعیت هر سفارش و برآورد زمان و هزینه</li>
            <li><ShieldCheck size={18} /> گفت‌وگوی مستقیم دربارهٔ جزئیات هر پروژه</li>
          </ul>
        </>}
      </aside>
      <form className="p-card p-auth-form" onSubmit={submit} noValidate>
        {mode !== "forgot" && !admin && <div className="p-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setError(""); }}><LogIn size={16} /> ورود</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "on" : ""} onClick={() => { setMode("register"); setError(""); }}><UserPlus size={16} /> ثبت‌نام</button>
        </div>}
        <h2>{titles[mode]}</h2>
        {mode === "register" && <>
          <label className="p-field"><span>نام و نام خانوادگی *</span><input value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={80} required /></label>
          <label className="p-field"><span>شماره موبایل <small>اختیاری</small></span><input value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" dir="ltr" maxLength={30} placeholder="09xxxxxxxxx" /></label>
        </>}
        <label className="p-field"><span>ایمیل *</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" dir="ltr" maxLength={120} required /></label>
        {mode !== "forgot" && <label className="p-field"><span>رمز عبور *</span>
          <span className="p-pass"><input type={show ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} dir="ltr" minLength={8} maxLength={72} required />
            <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
          {mode === "register" && <small className="p-help">دست‌کم ۸ نویسه</small>}
        </label>}
        {error && <p className="p-error" role="alert">{error}</p>}
        {notice && <p className="p-notice" role="status"><MailCheck size={17} /> {notice}</p>}
        <button type="submit" className="p-btn p-btn-primary p-btn-block" disabled={busy}>
          {busy ? "لطفاً صبر کن…" : mode === "login" ? "ورود" : mode === "register" ? "ساخت حساب" : "ارسال لینک بازیابی"} <ArrowUpLeft size={17} />
        </button>
        <div className="p-auth-links">
          {mode === "login" && panelMode === "supabase" && <button type="button" onClick={() => setMode("forgot")}><KeyRound size={15} /> رمز را فراموش کرده‌ای؟</button>}
          {mode === "forgot" && <button type="button" onClick={() => setMode("login")}>بازگشت به ورود</button>}
          {admin ? <Link href="/account/">ورود مشتری‌ها</Link> : <Link href="/">بازگشت به سایت</Link>}
        </div>
        {admin && panelMode === "local" && <button type="button" className="p-btn p-btn-ghost p-btn-block" onClick={demoAdmin} disabled={busy}>ورود سریع با حساب ادمین نمایشی</button>}
        <DemoBanner admin={admin} />
      </form>
    </div>
  </div>;
}
